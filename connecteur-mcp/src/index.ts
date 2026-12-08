// ===== CONNECTEUR MCP FITTRACK (Cloudflare Worker) =====
//
// Rôles :
//   - serveur d'autorisation OAuth pour Claude (bibliothèque workers-oauth-provider) ;
//   - connexion via Google, limitée à UNE adresse (secret EMAIL_AUTORISE) ;
//   - échange du jeton Google contre une session Firebase (signInWithIdp),
//     puis appels Firestore en tant que l'utilisateur → les règles Firestore s'appliquent ;
//   - endpoint MCP /mcp avec les outils de outils.ts.
//
// Secrets (wrangler secret put, jamais dans un fichier) :
//   GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, EMAIL_AUTORISE, FIREBASE_CLE_SERVEUR

import OAuthProvider, { type OAuthHelpers, type OAuthProviderOptions } from "@cloudflare/workers-oauth-provider";
import { createMcpHandler } from "agents/mcp/server";
import { Firestore, jetonFirebase } from "./firestore";
import { construireServeur } from "./outils";

export interface Env {
  OAUTH_KV: KVNamespace;
  OAUTH_PROVIDER: OAuthHelpers;
  FIREBASE_CLE_SERVEUR: string;
  FIREBASE_PROJECT_ID: string;
  PROFIL_DEFAUT?: string;
  GOOGLE_CLIENT_ID: string;
  GOOGLE_CLIENT_SECRET: string;
  EMAIL_AUTORISE: string;
}

interface Props {
  uid: string;
  email: string;
  firebaseRefresh: string;
}

const echapper = (v: string) => v.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function page(titre: string, corps: string, headers?: Headers, statut = 200): Response {
  const h = headers ?? new Headers();
  h.set("Content-Type", "text/html; charset=utf-8");
  return new Response(`<!doctype html><html lang="fr"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>${titre}</title>
<style>body{font:16px/1.5 system-ui,sans-serif;background:#0f0f1a;color:#e0e0e0;display:grid;place-items:center;min-height:100vh;margin:0}
main{background:#1a1a2e;border:1px solid #2a2a4a;border-radius:12px;padding:28px;max-width:420px;width:90%}
h1{font-size:20px;margin:0 0 12px}button{font:inherit;padding:10px 18px;border-radius:8px;border:1px solid #2a2a4a;cursor:pointer;margin-right:8px}
.ok{background:#e94560;color:#fff;border-color:#e94560}.non{background:transparent;color:#e0e0e0}small{color:#888}</style>
<main>${corps}</main></html>`, { status: statut, headers: h });
}

async function s256(verifier: string): Promise<string> {
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
  return btoa(String.fromCharCode(...new Uint8Array(h))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decoderJwt(jwt: string): Record<string, any> {
  const p = jwt.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
  return JSON.parse(atob(p + "===".slice((p.length + 3) % 4)));
}

// ----- Pages d'autorisation (consentement → Google → retour) -----
const pagesAuth: ExportedHandler<Env> = {
  async fetch(req, env) {
    const url = new URL(req.url);
    const oauth = env.OAUTH_PROVIDER;

    if (url.pathname === "/authorize" && req.method === "GET") {
      const demande = await oauth.parseAuthRequest(req);
      const details = await oauth.describeConsent(demande);
      const consent = await oauth.beginConsent(demande);
      return page("Autoriser l'accès à FitTrack", `
        <h1>Autoriser « ${echapper(details.clientName)} » à accéder à FitTrack ?</h1>
        <p>L'accès sera envoyé à <strong>${echapper(details.redirectHost)}</strong>.</p>
        ${details.redirectIsLoopback ? "<p><strong>⚠️ Une application de cet ordinateur.</strong> Continue seulement si tu viens de lancer la connexion.</p>" : ""}
        <p><small>Tu vas ensuite te connecter avec Google. Seul le compte autorisé peut finir la connexion.</small></p>
        <form method="post"><input type="hidden" name="handle" value="${echapper(consent.handle)}">
        <button class="ok" name="decision" value="approve">Autoriser</button>
        <button class="non" name="decision" value="deny">Refuser</button></form>`, consent.headers);
    }

    if (url.pathname === "/authorize" && req.method === "POST") {
      const form = await req.formData();
      const handle = String(form.get("handle"));
      if (form.get("decision") !== "approve") {
        const refus = await oauth.denyConsent(req, handle);
        return new Response(null, { status: 302, headers: refus.headers });
      }
      const ok = await oauth.approveConsent(req, handle);
      const verifier = crypto.randomUUID() + crypto.randomUUID();
      const { state, headers } = await oauth.beginUpstream(ok.request, { data: { verifier }, headers: ok.headers });
      const google = new URL("https://accounts.google.com/o/oauth2/v2/auth");
      google.search = new URLSearchParams({
        client_id: env.GOOGLE_CLIENT_ID,
        redirect_uri: `${url.origin}/callback`,
        response_type: "code",
        scope: "openid email",
        state,
        code_challenge: await s256(verifier),
        code_challenge_method: "S256",
        prompt: "select_account",
      }).toString();
      headers.set("Location", google.toString());
      return new Response(null, { status: 302, headers });
    }

    if (url.pathname === "/callback") {
      const { request: origine, data, headers } = await oauth.finishUpstream<{ verifier: string }>(req);
      const code = url.searchParams.get("code");
      if (!code) return page("Connexion annulée", "<h1>Connexion annulée</h1><p>Tu peux fermer cet onglet.</p>", headers, 400);

      // 1. Code Google → id_token
      const rep = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          code, client_id: env.GOOGLE_CLIENT_ID, client_secret: env.GOOGLE_CLIENT_SECRET,
          redirect_uri: `${url.origin}/callback`, grant_type: "authorization_code", code_verifier: data.verifier,
        }),
      });
      if (!rep.ok) return page("Erreur Google", `<h1>Erreur Google</h1><p>${echapper((await rep.text()).slice(0, 200))}</p>`, headers, 502);
      const { id_token } = (await rep.json()) as { id_token: string };

      // 2. Seul le compte autorisé passe (jeton reçu directement de Google en TLS)
      const infos = decoderJwt(id_token);
      const email = String(infos.email || "").toLowerCase();
      if (!infos.email_verified || email !== env.EMAIL_AUTORISE.trim().toLowerCase()) {
        return page("Accès refusé", "<h1>Accès refusé</h1><p>Ce compte Google n'est pas autorisé sur ce connecteur.</p>", headers, 403);
      }

      // 3. Jeton Google → session Firebase (même utilisateur que dans l'app)
      const fb = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithIdp?key=${env.FIREBASE_CLE_SERVEUR}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          postBody: `id_token=${id_token}&providerId=google.com`,
          requestUri: "http://localhost",
          returnSecureToken: true,
        }),
      });
      if (!fb.ok) return page("Erreur Firebase", `<h1>Erreur Firebase</h1><p>${echapper((await fb.text()).slice(0, 300))}</p>`, headers, 502);
      const session = (await fb.json()) as { localId: string; refreshToken: string };

      const { redirectTo } = await oauth.completeAuthorization({
        request: origine,
        userId: session.localId,
        metadata: { email },
        scope: origine.scope,
        props: { uid: session.localId, email, firebaseRefresh: session.refreshToken } satisfies Props,
      });
      headers.set("Location", redirectTo);
      return new Response(null, { status: 302, headers });
    }

    if (url.pathname === "/") {
      return page("FitTrack MCP", "<h1>Connecteur FitTrack</h1><p>Serveur MCP privé. Endpoint : <code>/mcp</code>.</p>");
    }
    return new Response("Introuvable", { status: 404 });
  },
};

// ----- Endpoint MCP (appelé seulement avec un jeton valide) -----
const apiMcp: ExportedHandler<Env> = {
  async fetch(req, env, ctx) {
    const props = (ctx as unknown as { props: Props }).props;
    const jeton = await jetonFirebase(env, props.uid, props.firebaseRefresh);
    const fs = new Firestore(env, jeton, props.uid);
    const handler = createMcpHandler(() => construireServeur(fs, env.PROFIL_DEFAUT || undefined), { route: "/mcp" });
    return handler(req, env, ctx);
  },
};

// Le fournisseur OAuth a besoin de l'URL publique du Worker : on le construit
// à la première requête, à partir de l'origine réelle.
let fournisseur: OAuthProvider<Env> | null = null;
function obtenirFournisseur(origine: string): OAuthProvider<Env> {
  if (fournisseur) return fournisseur;
  const options: OAuthProviderOptions<Env> = {
    apiRoute: "/mcp",
    apiHandler: apiMcp as any,
    defaultHandler: pagesAuth,
    authorizeEndpoint: "/authorize",
    tokenEndpoint: "/token",
    clientRegistrationEndpoint: "/register",
    clientIdMetadataDocumentEnabled: true,
    resourceMetadata: { resource: `${origine}/mcp`, authorization_servers: [origine] },
    accessTokenTTL: 3600,
  };
  fournisseur = new OAuthProvider<Env>(options);
  return fournisseur;
}

export default {
  fetch(req: Request, env: Env, ctx: ExecutionContext) {
    return obtenirFournisseur(new URL(req.url).origin).fetch(req, env, ctx);
  },
} satisfies ExportedHandler<Env>;
