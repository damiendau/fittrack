// ===== PHASES & HISTORIQUE DES OBJECTIFS =====
//
// POURQUOI CE FICHIER EXISTE
// --------------------------
// Avant, l'objectif kcal affiché dans le tableau était lu en direct
// dans le DOM (fonction getKcalObjectif() qui scrapait #resultats-objectif).
// Conséquence : dès qu'on changeait l'objectif, TOUTES les lignes passées
// affichaient le nouvel objectif. L'historique était réécrit rétroactivement.
//
// Le correctif : un HISTORIQUE DATÉ. Chaque objectif a une date de début.
// Pour un jour donné, l'objectif applicable est le dernier de l'historique
// dont la date de début est <= ce jour. Le passé ne bouge plus jamais.
//
// NOTE SUR LES DATES : on compare les dates en tant que CHAÎNES ISO
// ("2026-09-01" < "2026-09-02" est vrai en JS). C'est volontaire :
// ça évite tous les pièges de fuseau horaire de new Date().

// ===== LE PLAN =====
// PLAN_PHASES est défini dans plan-phases.js (données personnelles, non
// versionné, chargé avant ce fichier). Pour un clone du dépôt, copier
// plan-phases.exemple.js → plan-phases.js.

// ===== UTILITAIRES DATE (en chaînes ISO, sans objet Date) =====

// Renvoie la date du jour au format "YYYY-MM-DD" en heure LOCALE.
// (new Date().toISOString() renvoie de l'UTC → peut décaler d'un jour le soir.)
function isoAujourdhui() {
    const d = new Date();
    const mois = String(d.getMonth() + 1).padStart(2, "0");
    const jour = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + mois + "-" + jour;
}

// Nombre de jours entre deux dates ISO (b - a)
function joursEntre(a, b) {
    const da = new Date(a + "T00:00:00");
    const db = new Date(b + "T00:00:00");
    return Math.round((db - da) / 86400000);
}

// Ajoute n jours à une date ISO et renvoie une date ISO
function ajouterJours(iso, n) {
    const d = new Date(iso + "T00:00:00");
    d.setDate(d.getDate() + n);
    const mois = String(d.getMonth() + 1).padStart(2, "0");
    const jour = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + mois + "-" + jour;
}

// ===== HISTORIQUE DES OBJECTIFS =====
//
// Structure stockée dans donneesProfil.objectifsHistorique :
// [
//   { debut: "2026-09-01", kcal: 2300, prot: 150, lip: 65, gluc: 280,
//     type: "prise-de-masse", poidsDebut: 66.8, poidsCible: 68.1,
//     fin: "2026-10-31", source: "plan" | "manuel", libelle: "..." }
// ]
// Toujours trié par `debut` croissant.

// Convertit une phase du plan en enregistrement d'historique
function phaseVersObjectif(phase) {
    return {
        debut: phase.debut,
        fin: phase.fin,
        kcal: phase.kcal,
        prot: phase.prot,
        lip: phase.lip,
        gluc: phase.gluc,
        type: phase.type,
        poidsDebut: phase.poidsDebut,
        poidsCible: phase.poidsCible,
        source: "plan",
        phaseId: phase.id,
        // On garde l'objet { fr, en } entier : résoudre la langue ici la
        // figerait au moment de l'installation du plan, et un changement de
        // langue n'aurait plus aucun effet sur le nom des phases.
        libelle: phase.libelle
    };
}

// Installe le plan complet dans le profil (sans écraser les objectifs manuels)
function installerPlanPhases() {
    if (!donneesProfil) return;
    if (!Array.isArray(donneesProfil.objectifsHistorique)) {
        donneesProfil.objectifsHistorique = [];
    }
    const hist = donneesProfil.objectifsHistorique;

    PLAN_PHASES.forEach(function(phase) {
        const dejaLa = hist.findIndex(function(o) { return o.phaseId === phase.id; });
        const nouveau = phaseVersObjectif(phase);
        if (dejaLa === -1) {
            hist.push(nouveau);
        } else if (hist[dejaLa].source === "plan") {
            // On rafraîchit les phases du plan, mais on ne touche jamais
            // à un objectif que l'utilisateur a modifié à la main.
            hist[dejaLa] = nouveau;
        }
    });

    trierHistorique();
}

function trierHistorique() {
    if (!donneesProfil || !Array.isArray(donneesProfil.objectifsHistorique)) return;
    donneesProfil.objectifsHistorique.sort(function(a, b) {
        return a.debut < b.debut ? -1 : a.debut > b.debut ? 1 : 0;
    });
}

// Résout le libellé d'un objectif dans la langue active.
// Accepte aussi bien un objet { fr, en } (phases du plan) qu'une simple
// chaîne (objectifs manuels, entrées héritées).
function libellePhase(obj) {
    if (!obj || obj.libelle == null) return "";
    const l = obj.libelle;
    if (typeof l === "string") return l;
    return (typeof langueActive !== "undefined" && langueActive === "en") ? (l.en || l.fr) : l.fr;
}

// LE CŒUR DU CORRECTIF
// Renvoie l'objectif applicable à une date donnée = le dernier
// enregistrement dont `debut` <= date. Renvoie null si aucun.
function getObjectifPourDate(dateISO) {
    if (!donneesProfil || !Array.isArray(donneesProfil.objectifsHistorique)) return null;
    const hist = donneesProfil.objectifsHistorique;

    let trouve = null;
    for (let i = 0; i < hist.length; i++) {
        if (hist[i].debut <= dateISO) {
            trouve = hist[i];
        } else {
            break; // trié, donc inutile de continuer
        }
    }
    return trouve;
}

// Objectif du jour (raccourci)
function getObjectifCourant() {
    return getObjectifPourDate(isoAujourdhui());
}

// La phase du plan active aujourd'hui (pour l'affichage des macros)
function getPhaseCourante() {
    const auj = isoAujourdhui();
    for (let i = 0; i < PLAN_PHASES.length; i++) {
        if (PLAN_PHASES[i].debut <= auj && auj <= PLAN_PHASES[i].fin) {
            return PLAN_PHASES[i];
        }
    }
    return null;
}

// Enregistre un objectif MANUEL qui démarre aujourd'hui.
// C'est ce qui garantit que modifier l'objectif n'affecte que le futur :
// on ajoute un nouvel enregistrement daté d'aujourd'hui au lieu
// d'écraser l'objectif global.
function enregistrerObjectifManuel(objet) {
    if (!donneesProfil) return;
    if (!Array.isArray(donneesProfil.objectifsHistorique)) {
        donneesProfil.objectifsHistorique = [];
    }
    const hist = donneesProfil.objectifsHistorique;
    const auj = isoAujourdhui();

    const enreg = {
        debut: auj,
        fin: objet.dateCible || null,
        kcal: Math.round(objet.kcal),
        prot: objet.prot || null,
        lip: objet.lip || null,
        gluc: objet.gluc || null,
        type: objet.type,
        poidsDebut: objet.poidsDebut,
        poidsCible: objet.poidsCible,
        source: "manuel",
        phaseId: null,
        libelle: objet.libelle || (typeof t === "function" ? t("objectif.manuel") : "Objectif manuel")
    };

    // S'il existe déjà un objectif qui commence aujourd'hui, on le remplace
    // (on ne veut pas 10 enregistrements pour la même journée).
    const memeJour = hist.findIndex(function(o) { return o.debut === auj; });
    if (memeJour !== -1) {
        hist[memeJour] = enreg;
    } else {
        hist.push(enreg);
    }

    trierHistorique();
    sauvegarderProfilActuel();
}

// ===== POIDS OBJECTIF À DATE (interpolation DANS la phase) =====
//
// L'ancienne version interpolait depuis la toute première entrée de suivi
// jusqu'à la date cible, ce qui n'a plus de sens avec un plan par phases.
// Maintenant on interpole à l'intérieur de la phase concernée.
function poidsObjectifPourDate(dateISO) {
    const obj = getObjectifPourDate(dateISO);
    if (!obj) return null;
    if (obj.poidsDebut == null || obj.poidsCible == null) return obj.poidsCible ?? null;
    if (!obj.fin) return obj.poidsCible;

    const total = joursEntre(obj.debut, obj.fin);
    if (total <= 0) return obj.poidsCible;

    const ecoules = joursEntre(obj.debut, dateISO);
    const progression = Math.min(Math.max(ecoules / total, 0), 1);
    return obj.poidsDebut + (obj.poidsCible - obj.poidsDebut) * progression;
}

// ===== MOYENNE GLISSANTE 7 JOURS =====
//
// C'est LA métrique de décision. Le poids du jour oscille de ±1 kg
// (66,4 → 67,7 en 3 jours en juin 2026) : indécidable.
// La moyenne 7j lisse ça et rend la tendance lisible.
//
// On moyenne les entrées existantes des 7 derniers jours calendaires
// (fenêtre glissante, pas les 7 dernières entrées) : ça évite qu'un trou
// de plusieurs jours mélange deux semaines différentes.
function calculerMoyenne7j(dateISO, entrees) {
    const debutFenetre = ajouterJours(dateISO, -6);
    const dansFenetre = entrees.filter(function(e) {
        return e.date >= debutFenetre && e.date <= dateISO && typeof e.poids === "number";
    });
    if (dansFenetre.length === 0) return null;
    const somme = dansFenetre.reduce(function(acc, e) { return acc + e.poids; }, 0);
    return { valeur: somme / dansFenetre.length, n: dansFenetre.length };
}

// Variation de la moyenne 7j par rapport à 7 jours plus tôt → kg/semaine
function calculerTendanceHebdo(dateISO, entrees) {
    const maintenant = calculerMoyenne7j(dateISO, entrees);
    const avant = calculerMoyenne7j(ajouterJours(dateISO, -7), entrees);
    if (!maintenant || !avant) return null;
    if (maintenant.n < 3 || avant.n < 3) return null; // pas assez de données
    return maintenant.valeur - avant.valeur;
}

// ===== MIGRATION DES ANCIENS PROFILS =====
//
// Les entrées créées avant ce correctif n'ont pas de kcalObj/poidsObj figés.
// On NE LES INVENTE PAS : on les laisse à null et le tableau les résout
// via l'historique daté. Ce qu'on fait ici, c'est nettoyer les valeurs
// polluées par l'ancien bug (celles qui ont capturé un objectif du jour
// alors qu'elles concernaient une autre période).
function migrerProfilVersPhases() {
    if (!donneesProfil) return;

    // 1. Installer le plan de phases s'il n'y est pas
    installerPlanPhases();

    // 2. Reprendre l'ancien objectif unique, s'il existait, comme
    //    enregistrement historique démarrant à la 1re entrée de suivi.
    //    Comme ça la période avril→août 2026 garde un objectif cohérent.
    const hist = donneesProfil.objectifsHistorique;
    const dejaAncien = hist.some(function(o) { return o.phaseId === "historique-avant-plan"; });

    if (!dejaAncien && Array.isArray(donneesProfil.suivi) && donneesProfil.suivi.length > 0) {
        const dates = donneesProfil.suivi
            .map(function(e) { return e.date; })
            .filter(Boolean)
            .sort();
        const premiere = dates[0];

        if (premiere && premiere < PLAN_PHASES[0].debut) {
            // La sèche avril → 23 juillet 2026 : 1800 kcal visés,
            // macros telles qu'elles étaient suivies à l'époque.
            hist.push({
                debut: premiere,
                fin: "2026-07-23",
                kcal: 1800,
                prot: 160, lip: 50, gluc: 160,
                type: "seche",
                poidsDebut: 70.5,
                poidsCible: 65.0,
                source: "plan",
                phaseId: "historique-avant-plan",
                libelle: { fr: "Sèche (avril → juillet 2026)", en: "Cut (April - July 2026)" }
            });
            // La période vacances 24 juillet → 17 août : pas de comptage kcal
            hist.push({
                debut: "2026-07-24",
                fin: "2026-08-17",
                kcal: null,
                prot: null, lip: null, gluc: null,
                type: "maintien",
                poidsDebut: 65.2,
                // Cible = le PLAFOND toléré pendant les vacances (+2 kg),
                // pas le poids de départ : sinon l'écart affiché ressemble
                // à un retard alors qu'un mois sans comptage n'a pas de cible.
                poidsCible: 67.2,
                source: "plan",
                phaseId: "historique-vacances-2026",
                libelle: { fr: "Vacances (sans comptage)", en: "Holiday (no tracking)" }
            });
            trierHistorique();
        }
    }

    // 3. PURGER LES OBJECTIFS MANUELS QUI MASQUENT LE PLAN.
    //
    // Le formulaire "Objectif" créait un enregistrement manuel démarrant le
    // jour du clic. Comme la résolution prend le dernier objectif dont la
    // date de début précède le jour demandé, un objectif manuel posé au
    // milieu d'une phase l'écrasait jusqu'à la bascule suivante. Pendant la
    // mini-sèche de septembre 2026, 9 objectifs manuels ont ainsi fait
    // osciller la cible affichée entre 1293 et 1974 kcal — pour une phase
    // qui valait 1850 kcal du premier au dernier jour.
    //
    // On supprime ceux qui tombent À L'INTÉRIEUR d'une phase du plan. Ceux
    // posés hors plan (s'il en existe) sont conservés : eux font autorité.
    const dansUnePhaseDuPlan = function(dateISO) {
        return PLAN_PHASES.some(function(ph) {
            return ph.debut <= dateISO && dateISO <= ph.fin;
        });
    };

    const avant = hist.length;
    const supprimes = hist.filter(function(o) {
        return o.source === "manuel" && dansUnePhaseDuPlan(o.debut);
    });
    if (supprimes.length > 0) {
        donneesProfil.objectifsHistorique = hist.filter(function(o) {
            return !(o.source === "manuel" && dansUnePhaseDuPlan(o.debut));
        });
        console.info("[phases] " + supprimes.length + " objectif(s) manuel(s) supprimé(s) : ils masquaient une phase du plan.");

        // Les entrées de suivi concernées ont figé la cible erronée dans
        // kcalObj. On les réaligne sur la phase qui s'appliquait vraiment.
        let realignees = 0;
        (donneesProfil.suivi || []).forEach(function(e) {
            if (!e.date || !dansUnePhaseDuPlan(e.date)) return;
            const phase = PLAN_PHASES.filter(function(ph) {
                return ph.debut <= e.date && e.date <= ph.fin;
            })[0];
            if (!phase) return;
            if (e.kcalObj !== phase.kcal) { e.kcalObj = phase.kcal; realignees++; }
        });
        if (realignees > 0) {
            console.info("[phases] " + realignees + " objectif(s) kcal figé(s) réaligné(s) sur le plan.");
        }
    }

    // 4. Purger les objectifs figés incohérents.
    //    L'ancien bug pouvait écrire dans kcalObj l'objectif du jour de la
    //    SAISIE, pas celui de la période de l'entrée. Si la valeur figée
    //    diffère de l'objectif historique de plus de 400 kcal, elle est
    //    suspecte : on la remet à null pour laisser l'historique décider.
    let purgees = 0;
    (donneesProfil.suivi || []).forEach(function(e) {
        if (e.kcalObj == null) return;
        const attendu = getObjectifPourDate(e.date);
        if (!attendu || attendu.kcal == null) return;
        if (Math.abs(e.kcalObj - attendu.kcal) > 400) {
            e.kcalObj = null;
            purgees++;
        }
    });

    // 5. Idem pour poidsObj : l'ancienne interpolation globale est obsolète.
    (donneesProfil.suivi || []).forEach(function(e) {
        if (e.poidsObj == null) return;
        const attendu = poidsObjectifPourDate(e.date);
        if (attendu == null) return;
        if (Math.abs(e.poidsObj - attendu) > 3) {
            e.poidsObj = null;
        }
    });

    if (purgees > 0) {
        console.info("[phases] " + purgees + " objectifs kcal figés incohérents remis à null.");
    }

    sauvegarderProfilActuel();
}
