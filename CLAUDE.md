# FitTrack — project context

Personal nutrition / weight / training tracker. Hobby project, single user (me), multi-profile.
Live at https://fittrack-001.web.app (Firebase project `fittrack-001`).

> This file was written from a copy of the code dated early Oct 2026. If something below
> contradicts the code, trust the code and tell me so this file gets fixed.

## Folder layout
- **The live code is in `FitTrack\Firebase\`** (contains `firebase.json`, `index.html`, all JS/CSS).
  Paths in this file are relative to that folder; run `firebase deploy` from there.
- Other folders at the root (`V1`, `v2 firebase`, `temp old`, `Old`, `Export data`) are old versions
  or data exports — ignore unless I ask.
- This CLAUDE.md stays at the root `FitTrack\`, NOT in `Firebase\`: hosting serves `Firebase\` as-is
  and would publish it.

## Stack
- Vanilla JS (no framework, no bundler, no npm), plain `<script>` tags loaded in order from `index.html`.
- Firebase compat SDK 10.12.2 (Auth with Google popup + Firestore), Chart.js from CDN.
- Firestore layout: `users/{uid}/profils/{profileName}` — one document per profile holding all its data.
- i18n fr/en: `langues.js` (`t("key")`), `traductions.js`, `langue-ui.js`. UI text never hard-coded.
- **Code, identifiers and comments are in French.** Keep it that way in new code.

## Files (main ones)
| File | Role |
|---|---|
| `index.html` / `fittrack-index.html` | App shell. **Keep the two strictly identical** (historical ambiguity about which one is served; `firebase.json` serves `.`, so `index.html` is the real one). |
| `firebase-config.js` | Firebase init, Google sign-in, Firestore read/write of profiles. |
| `synchro.js` | Multi-device merge of profiles (pure functions) + screen refresh. Must load before `firebase-config.js`. |
| `stockage-local.js` | Firebase-free mode (localStorage). Must load before Firebase. |
| `profils.js` | Profile list/load/save, `sauvegarderProfilActuelAsync`, `synchroniserPoidsProfil`, `fusionnerProfil` (JSON import merge), `afficherInfo` modal. |
| `phases.js` | Dated goal history, 7-day average, weekly trend, `getObjectifPourDate` (reads `PLAN_PHASES`). |
| `plan-phases.js` | `PLAN_PHASES` — my real plan (personal data). **Git-ignored** but deployed; loaded before `phases.js`. Public template with fake values: `plan-phases.exemple.js` (keep its shape in sync). |
| `objectif.js` | Goal form — now a **calculator only** while a plan phase covers today. |
| `profil-calculs.js` | BMR / body fat / TDEE display calculations. |
| `suivi-tableau.js` | Daily tracking table + dashboard, `kcalObjectifPourEntree`. |
| `graphiques-charts.js` | Charts (daily / monthly). |
| `entrainement-data.js` / `entrainement.js` | Training programme data (`PROGRAMME`, `CARDIO`, exercise schematics) and training log. |
| `repas.js` | Meals sent from Claude: merges the Firestore inbox `profils/{nom}/repasEnAttente/{date}` into `suivi` (transaction), entry `repas[]` + day macros card / 🍽 detail. |
| `aliments.js` / `aliments-panneau.js` | Food database (large, ~390 KB — don't read it whole) and search panel. |
| `vues.js`, `nav-scroll.js`, `theme.js`, `init.js` | Views/navigation, theme, bootstrap. |
| `*.css` | Split by area (`base`, `ecrans`, `formulaires`, `suivi-tableau`, `entrainement`, `responsive`…). |
| `*.txt` | Old text copies of some files — **not the source**, ignore unless I ask. |
| `_backup-2026-08-18/` | Snapshot before the goal-history refactor; excluded from hosting. |

## MCP connector (`connecteur-mcp/`, repo root)
- Cloudflare Worker exposing FitTrack to Claude (claude.ai custom connector "FitTrack"): `lire_jour`, `lire_periode`, `ajouter_repas`, `supprimer_repas_en_attente`. See its README.
- Google sign-in limited to one email → Firebase session → Firestore REST as the user (rules apply). It never writes the profile doc, only the `repasEnAttente` inbox.
- Used by the private artifact "Plan repas FitTrack" (claude.ai) for its add buttons and /macros chat.

## Data model rules
- **Goals are a dated history**, `donneesProfil.objectifsHistorique`, sorted by `debut`. The goal for a
  date = last record with `debut <= date`. Dates are compared as **ISO strings** (`YYYY-MM-DD`) on purpose,
  to avoid timezone bugs from `new Date()`. Editing a goal appends a record starting today — the past is
  immutable. Never go back to a single `objectif` value.
- Each daily entry stores a frozen `kcalObj`, so changing a goal never rewrites history.
  Charts must read the per-date goal, never one value for every point.
- `objectifSilencieux` prevents `chargerProfil()` from creating a spurious goal record when it
  re-dispatches the goal form to refresh the display.
- Waist circumference = `tourTaille` on each entry. **`taille` is height** in the profile — don't mix them.
- Weight decisions use the **7-day rolling average** and weekly trend (both in `phases.js`), never one day.
- Profile weight auto-syncs to the 7-day average (`synchroniserPoidsProfil()`), so BMR/TDEE never use a
  stale manually typed weight.
- JSON import merges (`fusionnerProfil`): `objectifsHistorique` merged by `debut`.

## Plan phases (`PLAN_PHASES` in `plan-phases.js`)
- Each phase: `id`, `libelle {fr,en}`, `debut`, `fin`, `kcal`, `prot`, `lip`, `gluc`, `poidsDebut`, `poidsCible`.
- A phase covering today wins over any manual goal: `objectif.js` must NOT call `enregistrerObjectifManuel`
  in that case (it shows an info banner instead). `migrerProfilVersPhases` purges manual goals inside a
  phase and realigns the frozen `kcalObj` of affected entries.
- **The plan lives in three places that must stay in sync** when phases change:
  1. `plan-phases.js` → `PLAN_PHASES` (git-ignored: never commit it; + bump the cache-buster, see Deploy)
  2. the `/macros` skill → `references/phases.md`
  3. my Claude chat profile instructions (I paste them myself)
  Always remind me of 2 and 3 when you change 1.
- My personal numbers (TDEE, targets) come from the plan/skill — never recompute TDEE from a formula.

## Saving
- Saves must **await** the Firestore write and then show success/failure (`afficherInfo` green/red modal).
  Never announce success before the write resolves.
- **Never write a profile with a plain `set()`.** `sauvegarderProfilFirestore` does a three-way merge (last known
  server version / this device / server) in a transaction, one access at a time, so a stale tab can't erase
  another device's data. Pure merge functions are in `synchro.js`; open tabs listen live (`ecouterProfilFirestore`).
- A new array in the profile whose items have an identity needs its key in `CLES_FUSION` (`synchro.js`).
- `kcal` is a total (meals + typed by hand): merge it through `recalerKcal`, never as a plain value.

## Local mode (`stockage-local.js`)
- Activated by `?local` in the URL, by opening via `file://`, or by the "Mode local" button on the login screen.
- Data then lives in this browser's localStorage only — no sync with Firestore. Flow: import my JSON export,
  work, export again.
- `signInWithPopup` does NOT work from `file://`. To test the online mode locally, serve over http, e.g.
  `python -m http.server 8777` then http://localhost:8777/index.html (add `?local` for offline mode).

## Deploy
- `firebase deploy --only hosting` (Firebase CLI, from this folder). `firebase.json` ignores backups,
  dotfiles and some `.txt`.
- **Every local asset carries `?v=YYYY-MM-DD[letter]`** in `index.html`. Bump it on all `src=`/`href=` on
  every deploy (otherwise browsers keep stale JS), then copy `index.html` → `fittrack-index.html`.
- Check after deploy that the live site serves the new `?v=`.

## Testing
- No test suite. Syntax-check with `node --check file.js` if Node is installed; for logic, write a small
  throwaway Node/browser harness against a real JSON export (that's how the goal-history fix was verified:
  "set today's goal → past rows unchanged").
- Screenshots of this app can come back blank in automated browsers — verify rendering by reading the DOM.

## Don'ts
- Don't introduce a framework, bundler or npm dependency without asking.
- Don't rename French identifiers to English.
- Don't touch `aliments.js` content unless asked (generated food DB).
- Don't use / reintroduce the manual goal form as a way to set targets — it's a calculator now.

## Git
- Public repo: https://github.com/damiendau/fittrack (root `FitTrack\`, old versions/exports/backups ignored).
- Never commit personal data: `Firebase/plan-phases.js`, JSON exports, `_backup-*` are in `.gitignore`.
  Body figures, TDEE measurements and plan notes go in `plan-phases.js`, not in versioned files.
