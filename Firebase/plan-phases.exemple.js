// ===== PLAN D'EXEMPLE (VALEURS FICTIVES) =====
// Modèle de plan-phases.js. Le vrai fichier contient des données personnelles
// et n'est pas versionné. Pour lancer l'app depuis un clone :
//   copier plan-phases.exemple.js → plan-phases.js, puis adapter les valeurs.
//
// Chaque phase porte :
//   debut / fin   : bornes ISO (fin incluse)
//   kcal          : objectif quotidien
//   prot/lip/gluc : macros en grammes
//   poidsDebut / poidsCible : pour interpoler le "poids objectif à date"
//   type          : "prise-de-masse" | "seche" | "maintien"
//   note          : texte libre affiché avec la phase (fr / en)
const PLAN_PHASES = [
    {
        id: "maintien-exemple",
        libelle: { fr: "Maintien (exemple)", en: "Maintenance (example)" },
        debut: "2026-01-01", fin: "2026-03-31",
        kcal: 2200, prot: 140, lip: 65, gluc: 270,
        poidsDebut: 70.0, poidsCible: 70.0,
        type: "maintien",
        note: {
            fr: "Phase fictive pour l'exemple.",
            en: "Fictional phase for the example."
        }
    },
    {
        id: "prise-exemple",
        libelle: { fr: "Prise de masse (exemple)", en: "Lean bulk (example)" },
        debut: "2026-04-01", fin: "2026-09-30",
        kcal: 2450, prot: 150, lip: 70, gluc: 310,
        poidsDebut: 70.0, poidsCible: 73.0,
        type: "prise-de-masse",
        note: {
            fr: "Phase fictive pour l'exemple.",
            en: "Fictional phase for the example."
        }
    },
    {
        id: "seche-exemple",
        libelle: { fr: "Sèche (exemple)", en: "Cut (example)" },
        debut: "2026-10-01", fin: "2027-12-31",
        kcal: 1950, prot: 170, lip: 60, gluc: 190,
        poidsDebut: 73.0, poidsCible: 69.0,
        type: "seche",
        note: {
            fr: "Phase fictive pour l'exemple.",
            en: "Fictional phase for the example."
        }
    }
];
