// ===== ACCÈS FIRESTORE (API REST) =====
//
// Le connecteur agit EN TANT QUE l'utilisateur Firebase (jeton d'identité
// obtenu à la connexion Google) : les règles de sécurité Firestore
// s'appliquent exactement comme dans l'app. Aucune clé de service.

export interface EnvFirebase {
  // Clé d'API DÉDIÉE au connecteur (secret) : la clé web de l'app est restreinte
  // à ses sites et refuse les appels serveur. Limitée à Identity Toolkit + Token Service.
  FIREBASE_CLE_SERVEUR: string;
  FIREBASE_PROJECT_ID: string;
}

// ----- Jetons -----
const cacheJetons = new Map<string, { jeton: string; expire: number }>();

// Échange le refresh token Firebase contre un jeton d'identité (1 h), mis en cache.
export async function jetonFirebase(env: EnvFirebase, uid: string, refresh: string): Promise<string> {
  const c = cacheJetons.get(uid);
  if (c && c.expire > Date.now() + 60_000) return c.jeton;

  const rep = await fetch(`https://securetoken.googleapis.com/v1/token?key=${env.FIREBASE_CLE_SERVEUR}`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: refresh }),
  });
  if (!rep.ok) throw new Error(`Session Firebase expirée (${rep.status}) : reconnecte le connecteur dans Claude.`);
  const d = (await rep.json()) as { id_token: string; expires_in: string };
  cacheJetons.set(uid, { jeton: d.id_token, expire: Date.now() + Number(d.expires_in) * 1000 });
  return d.id_token;
}

// ----- Conversion valeurs Firestore <-> JS -----
type ValeurFs = Record<string, any>;

export function versJs(v: ValeurFs | undefined): any {
  if (!v) return null;
  if ("nullValue" in v) return null;
  if ("booleanValue" in v) return v.booleanValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return v.doubleValue;
  if ("stringValue" in v) return v.stringValue;
  if ("timestampValue" in v) return v.timestampValue;
  if ("arrayValue" in v) return (v.arrayValue.values || []).map(versJs);
  if ("mapValue" in v) return champsVersJs(v.mapValue.fields || {});
  return null;
}
export function champsVersJs(champs: Record<string, ValeurFs>): Record<string, any> {
  const o: Record<string, any> = {};
  for (const k in champs) o[k] = versJs(champs[k]);
  return o;
}
export function versFs(v: any): ValeurFs {
  if (v === null || v === undefined) return { nullValue: null };
  if (typeof v === "boolean") return { booleanValue: v };
  if (typeof v === "number") return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  if (typeof v === "string") return { stringValue: v };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(versFs) } };
  const fields: Record<string, ValeurFs> = {};
  for (const k in v) if (v[k] !== undefined) fields[k] = versFs(v[k]);
  return { mapValue: { fields } };
}

// ----- Client -----
export class Firestore {
  private racine: string;
  constructor(private env: EnvFirebase, private jeton: string, public uid: string) {
    this.racine = `projects/${env.FIREBASE_PROJECT_ID}/databases/(default)/documents`;
  }

  private async appel(url: string, init: RequestInit = {}): Promise<any> {
    const rep = await fetch(url, {
      ...init,
      headers: { Authorization: `Bearer ${this.jeton}`, "Content-Type": "application/json", ...(init.headers || {}) },
    });
    if (rep.status === 404) return null;
    if (!rep.ok) throw new Error(`Firestore ${rep.status} : ${(await rep.text()).slice(0, 300)}`);
    return rep.json();
  }

  private url(chemin: string): string {
    return `https://firestore.googleapis.com/v1/${this.racine}/${chemin}`;
  }

  cheminProfil(nom: string): string {
    return `users/${this.uid}/profils/${encodeURIComponent(nom)}`;
  }

  async listerProfils(): Promise<string[]> {
    const d = await this.appel(this.url(`users/${this.uid}/profils?pageSize=50&mask.fieldPaths=profil`));
    return (d?.documents || []).map((doc: any) => decodeURIComponent(doc.name.split("/").pop()));
  }

  // Lit seulement les champs demandés (le profil contient aussi tout le journal d'entraînement)
  async lireProfil(nom: string, champs: string[]): Promise<Record<string, any> | null> {
    const masque = champs.map((c) => `mask.fieldPaths=${c}`).join("&");
    const d = await this.appel(this.url(`${this.cheminProfil(nom)}?${masque}`));
    return d ? champsVersJs(d.fields || {}) : null;
  }

  async lireBoite(nom: string, date: string): Promise<any[]> {
    const d = await this.appel(this.url(`${this.cheminProfil(nom)}/repasEnAttente/${date}`));
    return d ? (champsVersJs(d.fields || {}).repas || []) : [];
  }

  async listerBoites(nom: string): Promise<Record<string, any[]>> {
    const d = await this.appel(this.url(`${this.cheminProfil(nom)}/repasEnAttente?pageSize=300`));
    const res: Record<string, any[]> = {};
    for (const doc of d?.documents || []) {
      const repas = champsVersJs(doc.fields || {}).repas || [];
      if (repas.length) res[doc.name.split("/").pop()] = repas;
    }
    return res;
  }

  // Ajout ATOMIQUE dans la boîte du jour (aucune lecture préalable, aucune course
  // possible avec l'app ou un autre appel) : appendMissingElements.
  async deposerRepas(nom: string, date: string, repas: Record<string, any>): Promise<void> {
    const doc = `${this.racine}/${this.cheminProfil(nom)}/repasEnAttente/${date}`;
    await this.appel(`https://firestore.googleapis.com/v1/${this.racine}:commit`, {
      method: "POST",
      body: JSON.stringify({
        writes: [{
          update: { name: doc, fields: { date: versFs(date) } },
          updateMask: { fieldPaths: ["date"] },
          updateTransforms: [{ fieldPath: "repas", appendMissingElements: { values: [versFs(repas)] } }],
        }],
      }),
    });
  }

  // Retire un repas de la boîte, en transaction (lecture + écriture conditionnée)
  async retirerRepas(nom: string, date: string, id: string): Promise<boolean> {
    const chemin = `${this.cheminProfil(nom)}/repasEnAttente/${date}`;
    const tx = await this.appel(`https://firestore.googleapis.com/v1/${this.racine}:beginTransaction`, { method: "POST", body: "{}" });
    const d = await this.appel(`${this.url(chemin)}?transaction=${encodeURIComponent(tx.transaction)}`);
    const repas: any[] = d ? (champsVersJs(d.fields || {}).repas || []) : [];
    const reste = repas.filter((r) => r.id !== id);
    if (reste.length === repas.length) return false;
    const nomDoc = `${this.racine}/${chemin}`;
    await this.appel(`https://firestore.googleapis.com/v1/${this.racine}:commit`, {
      method: "POST",
      body: JSON.stringify({
        transaction: tx.transaction,
        writes: [reste.length
          ? { update: { name: nomDoc, fields: { date: versFs(date), repas: versFs(reste) } } }
          : { delete: nomDoc }],
      }),
    });
    return true;
  }
}
