# FitTrack

A personal nutrition, body-weight and training tracker built in vanilla JavaScript on Firebase. I use it every day to run my diet phases (lean bulk, cut, maintenance) and my gym programme.

**Live:** https://fittrack-001.web.app (sign in with Google)

## Features

- **Daily log**: calories, protein, fat, carbs, body weight and waist for each day, compared against that day's target. There's also a monthly view.
- **Food search panel** with a built-in food database, to fill in the macros of a meal.
- **Planned diet phases**: each phase has dates, calorie and macro targets, and start and target weights. The phase covering today sets the target automatically.
- **Goals kept as a dated history**: changing a goal adds a new record starting today, and every daily entry stores the target it was logged against. Past rows and charts never change after the fact.
- **Decisions based on trends**: a 7-day rolling average weight and a weekly trend, rather than single weigh-ins. The profile weight syncs to the rolling average automatically, so BMR and TDEE never use a stale value.
- **Charts** (Chart.js): weight against the planned target weight, waist, and daily calories against the target for each date.
- **Training**: a fixed weekly split with exercise cards (SVG movement diagrams, video search links) and a log of weight and reps for progressive overload.
- **Multi-profile**, **French/English UI**, light and dark theme, works on mobile.
- **Offline / local mode** (`?local`): data stays in the browser's localStorage, with JSON import (merge) and export.

## Tech

- Vanilla JS, HTML and CSS. No framework, no bundler, no npm: plain `<script>` tags loaded in order.
- Firebase Authentication (Google) and Cloud Firestore (`users/{uid}/profils/{profile}`), using the compat SDK 10.12.2.
- Chart.js loaded from a CDN.
- Firebase Hosting. Local assets carry a `?v=` cache-buster.
- Identifiers and comments are in French.

## Project layout

```
Firebase/               the deployed app (firebase.json, index.html, JS, CSS)
  phases.js             dated goal history, 7-day average, weekly trend
  plan-phases.exemple.js  diet plan template (fictional values)
  suivi-tableau.js      daily tracking table and dashboard
  graphiques-charts.js  charts
  entrainement*.js      training programme and log
  stockage-local.js     localStorage mode (no Firebase)
CLAUDE.md               project notes for AI-assisted development
```

## Running locally

My real diet plan is personal data, so it isn't in the repo. Create it from the template first:

```bash
cd Firebase
cp plan-phases.exemple.js plan-phases.js
python -m http.server 8777
```

Then open http://localhost:8777/index.html?local for offline mode. Google sign-in needs a page served over http(s) and a Firebase project of your own (`firebase-config.js`).

## Deploy

```bash
cd Firebase
firebase deploy --only hosting
```

The Firebase web API key in `firebase-config.js` is a public client identifier. Access is controlled by Firestore security rules.
