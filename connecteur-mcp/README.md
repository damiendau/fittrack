# Connecteur MCP FitTrack

Serveur MCP (Cloudflare Worker, gratuit) qui permet à Claude (chats claude.ai, artifact
« Plan repas ») de **lire** une journée FitTrack et d'y **ajouter** des repas / kcal.

- Connexion Google limitée à une adresse (`EMAIL_AUTORISE`), puis session Firebase du même
  utilisateur → Firestore est appelé avec ses droits, les règles de sécurité s'appliquent.
- Le connecteur n'écrit **jamais** dans le document du profil : il dépose les repas dans
  `users/{uid}/profils/{nom}/repasEnAttente/{date}`. FitTrack les intègre au suivi
  (transaction) à l'ouverture ou au retour sur l'onglet (`Firebase/repas.js`).

Outils : `lister_profils`, `lire_jour`, `lire_periode`, `ajouter_repas`, `supprimer_repas_en_attente`.

## Commandes
```
npm install
npx tsc -p .                 # vérification des types
npx wrangler deploy          # déploiement
npx wrangler tail            # logs en direct
```
Test local des outils sur un faux Firestore : `npx wrangler dev test/serveur-test.ts --port 8799`.

Secrets (jamais dans un fichier) : `npx wrangler secret put GOOGLE_CLIENT_ID`,
`GOOGLE_CLIENT_SECRET`, `EMAIL_AUTORISE`, `FIREBASE_CLE_SERVEUR` (clé d'API dédiée au
connecteur, restreinte aux API Identity Toolkit et Token Service : la clé web de l'app
n'accepte que les appels de son site). Optionnel : variable `PROFIL_DEFAUT`.
