// ===== OUTILS MCP EXPOSÉS À CLAUDE =====
//
// Règle d'or : le connecteur n'écrit jamais dans le document du profil
// (l'app le réécrit en entier). Il dépose les repas dans repasEnAttente/{date},
// et FitTrack les intègre au suivi à la prochaine ouverture (voir repas.js).

import { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { Firestore } from "./firestore";

const DATE = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format AAAA-MM-JJ");

export function aujourdhuiLisbonne(): string {
  // en-CA donne directement AAAA-MM-JJ
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Lisbon" }).format(new Date());
}

function texte(objet: unknown) {
  return { content: [{ type: "text" as const, text: JSON.stringify(objet, null, 2) }] };
}

function arrondi(n: unknown): number {
  return Math.round((Number(n) || 0) * 10) / 10;
}

// Objectif applicable à une date = dernier enregistrement avec debut <= date
function objectifPourDate(historique: any[] | undefined, date: string) {
  let trouve: any = null;
  for (const o of [...(historique || [])].sort((a, b) => (a.debut < b.debut ? -1 : 1))) {
    if (o.debut <= date) trouve = o; else break;
  }
  if (!trouve) return null;
  const lib = trouve.libelle;
  return {
    kcal: trouve.kcal ?? null, prot: trouve.prot ?? null, lip: trouve.lip ?? null, gluc: trouve.gluc ?? null,
    phase: typeof lib === "object" && lib ? (lib.fr || lib.en) : lib ?? null,
  };
}

function sommeMacros(repas: any[]) {
  return {
    prot: arrondi(repas.reduce((s, r) => s + (Number(r.prot) || 0), 0)),
    lip: arrondi(repas.reduce((s, r) => s + (Number(r.lip) || 0), 0)),
    gluc: arrondi(repas.reduce((s, r) => s + (Number(r.gluc) || 0), 0)),
  };
}

export function construireServeur(fs: Firestore, profilDefaut?: string): McpServer {
  const serveur = new McpServer({ name: "fittrack", version: "1.0.0" });

  async function choisirProfil(profil?: string): Promise<string> {
    if (profil) return profil;
    if (profilDefaut) return profilDefaut;
    const profils = await fs.listerProfils();
    if (profils.length === 1) return profils[0];
    throw new Error(`Plusieurs profils (${profils.join(", ")}) : précise "profil".`);
  }

  // Bilan d'une date : entrée de suivi (repas intégrés + saisie manuelle) + boîte en attente
  async function bilan(profil: string, date: string, profilData?: Record<string, any> | null) {
    const p = profilData ?? (await fs.lireProfil(profil, ["suivi", "objectifsHistorique"]));
    if (!p) throw new Error(`Profil introuvable : ${profil}`);
    const entree = (p.suivi || []).find((e: any) => e && e.date === date) || null;
    const integres: any[] = (entree && entree.repas) || [];
    const attente = await fs.lireBoite(profil, date);
    const kcalAttente = attente.reduce((s, r) => s + (Number(r.kcal) || 0), 0);
    const kcalRepasIntegres = integres.reduce((s, r) => s + (Number(r.kcal) || 0), 0);
    const kcalTotal = Math.round((entree?.kcal || 0) + kcalAttente);
    const objectif = objectifPourDate(p.objectifsHistorique, date);
    return {
      date, profil,
      pesee: entree?.poids ?? null,
      kcalTotal,
      kcalSaisiesALaMain: Math.max(0, Math.round((entree?.kcal || 0) - kcalRepasIntegres)),
      macrosDesRepas: sommeMacros([...integres, ...attente]),
      objectif,
      resteKcal: objectif?.kcal != null ? objectif.kcal - kcalTotal : null,
      repas: integres.map((r) => ({ ...r, statut: "intégré" })),
      enAttente: attente.map((r) => ({ ...r, statut: "en attente de la pesée du jour" })),
    };
  }

  serveur.registerTool("lister_profils", {
    title: "Lister les profils FitTrack",
    description: "Liste les profils FitTrack de l'utilisateur.",
    annotations: { readOnlyHint: true },
  }, async () => texte({ profils: await fs.listerProfils() }));

  serveur.registerTool("lire_jour", {
    title: "Lire une journée FitTrack",
    description:
      "Calories et macros d'une journée dans FitTrack : total du jour, repas détaillés, objectif de la phase et reste à manger. " +
      "Date par défaut : aujourd'hui (heure de Lisbonne).",
    inputSchema: z.object({
      date: DATE.optional().describe("AAAA-MM-JJ, défaut aujourd'hui"),
      profil: z.string().optional().describe("Nom du profil, si plusieurs"),
    }),
    annotations: { readOnlyHint: true },
  }, async ({ date, profil }) => {
    const nom = await choisirProfil(profil);
    return texte(await bilan(nom, date || aujourdhuiLisbonne()));
  });

  serveur.registerTool("lire_periode", {
    title: "Lire une période FitTrack",
    description: "Par jour sur une période (31 jours max) : pesée, kcal, macros des repas détaillés et objectif kcal.",
    inputSchema: z.object({ du: DATE, au: DATE, profil: z.string().optional() }),
    annotations: { readOnlyHint: true },
  }, async ({ du, au, profil }) => {
    if (au < du) throw new Error("'au' doit être après 'du'.");
    const nom = await choisirProfil(profil);
    const p = await fs.lireProfil(nom, ["suivi", "objectifsHistorique"]);
    if (!p) throw new Error(`Profil introuvable : ${nom}`);
    const boites = await fs.listerBoites(nom);
    const jours: any[] = [];
    const d = new Date(du + "T12:00:00Z");
    for (let i = 0; i < 31; i++) {
      const iso = d.toISOString().slice(0, 10);
      if (iso > au) break;
      const e = (p.suivi || []).find((x: any) => x && x.date === iso);
      const attente = boites[iso] || [];
      const repas = [...((e && e.repas) || []), ...attente];
      if (e || attente.length) {
        jours.push({
          date: iso, pesee: e?.poids ?? null,
          kcal: Math.round((e?.kcal || 0) + attente.reduce((s, r) => s + (Number(r.kcal) || 0), 0)) || null,
          macrosDesRepas: repas.length ? sommeMacros(repas) : null,
          kcalObjectif: e?.kcalObj ?? objectifPourDate(p.objectifsHistorique, iso)?.kcal ?? null,
        });
      }
      d.setUTCDate(d.getUTCDate() + 1);
    }
    return texte({ profil: nom, du, au, jours });
  });

  serveur.registerTool("ajouter_repas", {
    title: "Ajouter un repas à FitTrack",
    description:
      "AJOUTE un repas (ou des kcal saisies à la main) au total d'une journée FitTrack, sans rien remplacer. " +
      "Date par défaut : aujourd'hui (Lisbonne). Pour des kcal seules, mettre seulement kcal et un libellé du type « Saisie manuelle ». " +
      "N'invente jamais de valeurs : demande-les si elles manquent. Le repas apparaît dans FitTrack à la prochaine ouverture de l'app.",
    inputSchema: z.object({
      libelle: z.string().min(1).max(120).describe("Nom du repas, ex. « C · bœuf vermicelles »"),
      kcal: z.number().min(0).max(5000),
      prot: z.number().min(0).max(400).optional().describe("Protéines (g)"),
      lip: z.number().min(0).max(400).optional().describe("Lipides (g)"),
      gluc: z.number().min(0).max(800).optional().describe("Glucides (g)"),
      date: DATE.optional(),
      profil: z.string().optional(),
    }),
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false },
  }, async ({ libelle, kcal, prot, lip, gluc, date, profil }) => {
    const nom = await choisirProfil(profil);
    const jour = date || aujourdhuiLisbonne();
    const repas: Record<string, any> = {
      id: crypto.randomUUID(), libelle, kcal: Math.round(kcal),
      source: "claude", ajouteLe: new Date().toISOString(),
    };
    if (prot != null) repas.prot = arrondi(prot);
    if (lip != null) repas.lip = arrondi(lip);
    if (gluc != null) repas.gluc = arrondi(gluc);
    await fs.deposerRepas(nom, jour, repas);
    return texte({ ajoute: repas, bilanDuJour: await bilan(nom, jour) });
  });

  serveur.registerTool("supprimer_repas_en_attente", {
    title: "Retirer un repas en attente",
    description:
      "Retire un repas ajouté par erreur tant qu'il est encore « en attente » (pas encore intégré par l'app). " +
      "Un repas déjà intégré se supprime dans FitTrack (icône 🍽 du jour).",
    inputSchema: z.object({ date: DATE, id: z.string(), profil: z.string().optional() }),
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true },
  }, async ({ date, id, profil }) => {
    const nom = await choisirProfil(profil);
    const ok = await fs.retirerRepas(nom, date, id);
    return texte(ok ? { retire: id, bilanDuJour: await bilan(nom, date) }
                    : { retire: null, message: "Introuvable dans les repas en attente (déjà intégré ? → le supprimer dans FitTrack)." });
  });

  return serveur;
}
