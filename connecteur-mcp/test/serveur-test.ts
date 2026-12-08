// Serveur de test LOCAL uniquement (jamais déployé) : outils MCP sur un faux Firestore.
import { createMcpHandler } from "agents/mcp/server";
import { construireServeur } from "../src/outils";

const boites: Record<string, any[]> = {};
const faux: any = {
  listerProfils: async () => ["Test"],
  lireProfil: async () => ({
    suivi: [{ date: "2026-01-15", poids: 80, kcal: 900, kcalObj: 2500, repas: [{ id: "x", libelle: "Plat test", kcal: 600, prot: 40, lip: 20, gluc: 60 }] }],
    objectifsHistorique: [{ debut: "2026-01-01", kcal: 2500, prot: 150, lip: 70, gluc: 300, libelle: { fr: "Phase test" } }],
  }),
  lireBoite: async (_n: string, d: string) => boites[d] || [],
  listerBoites: async () => boites,
  deposerRepas: async (_n: string, d: string, r: any) => { (boites[d] ||= []).push(r); },
  retirerRepas: async (_n: string, d: string, id: string) => { const a = boites[d] || []; const i = a.findIndex(r => r.id === id); if (i < 0) return false; a.splice(i, 1); return true; },
};
export default {
  fetch(req: Request, env: unknown, ctx: ExecutionContext) {
    return createMcpHandler(() => construireServeur(faux), { route: "/mcp" })(req, env, ctx);
  },
};
