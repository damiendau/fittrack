// ===== SECTION ENTRAÎNEMENT =====
//
// Trois onglets :
//   1. Programme — le split 5 jours, exercices, alternatives, schémas
//   2. Repas     — le timing alimentaire de la phase en cours
//   3. Journal   — les charges soulevées (surcharge progressive)
//
// Le journal est la partie la plus importante : suivre le poids et les
// calories sans suivre les charges, c'est mesurer le résultat sans mesurer
// la cause. C'est la surcharge progressive qui construit le muscle.

let ongletEntrainement = "programme";
let jourJournalActif = 1;

function langueCourte() {
    return (typeof langueActive !== "undefined" && langueActive === "en") ? "en" : "fr";
}

// Échappe le texte saisi par l'utilisateur avant de l'injecter dans du HTML.
// Sans ça, taper un guillemet dans le journal ("80x8 \"facile\"") casserait
// l'attribut value de l'input.
function echapper(texte) {
    if (texte == null) return "";
    return String(texte)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

// ===== ONGLET 1 : PROGRAMME =====
function rendreProgramme() {
    const lg = langueCourte();
    const phase = getPhaseCourante();
    const typePhase = phase ? phase.type : "prise-de-masse";

    const ech = ECHAUFFEMENT[lg];
    const texteEchauffement = (typePhase === "seche") ? ech.seche : ech.bulk;

    let html = `
        <div class="entr-bandeau">
            <div>
                <span class="entr-bandeau-label">${t("entr.splitActuel")}</span>
                <strong>${t("entr.split5j")}</strong>
            </div>
            <p class="entr-bandeau-note">${t("entr.frequenceNote")}</p>
        </div>

        <div class="entr-bloc entr-bloc-echauffement">
            <h3>${ech.titre}</h3>
            <p>${texteEchauffement}</p>
            <p class="entr-approche">${ech.approche}</p>
        </div>

        <div class="entr-bloc entr-bloc-cardio">
            <h3>${t("entr.cardio")}</h3>
            <p>${CARDIO[lg][typePhase] || CARDIO[lg]["maintien"]}</p>
        </div>

        <div class="entr-bloc">
            <h3>${t("entr.legende")}</h3>
            <div class="entr-legende-badges">
                <div><span class="exo-badge badge-poly">${t("entr.badge.poly")}</span> ${t("entr.legende.poly")}</div>
                <div><span class="exo-badge badge-iso">${t("entr.badge.iso")}</span> ${t("entr.legende.iso")}</div>
                <div><span class="exo-badge badge-optionnel">${t("entr.badge.optionnel")}</span> ${t("entr.legende.optionnel")}</div>
            </div>
        </div>
    `;

    // Les 5 journées
    PROGRAMME.forEach(function(jour) {
        html += `
        <div class="entr-jour" data-jour="${jour.jour}">
            <button type="button" class="entr-jour-entete" data-toggle-jour="${jour.jour}">
                <span class="entr-jour-num">J${jour.jour}</span>
                <span class="entr-jour-nom">
                    <strong>${jour.nom[lg]}</strong>
                    <em>${jour.resume[lg]}</em>
                </span>
                <span class="entr-jour-compte">${jour.exercices.length} ${t("entr.exos")}</span>
                <span class="entr-chevron">▾</span>
            </button>
            <div class="entr-jour-contenu">
        `;

        jour.exercices.forEach(function(exo, i) {
            const schemaHtml = (exo.schema && SCHEMAS[exo.schema]) ? SCHEMAS[exo.schema]() : "";

            // Badges : polyarticulaire vs isolation (règle de l'échec) et
            // essentiel vs optionnel (si la séance doit être écourtée).
            const badgeType = exo.type === "iso"
                ? `<span class="exo-badge badge-iso">${t("entr.badge.iso")}</span>`
                : `<span class="exo-badge badge-poly">${t("entr.badge.poly")}</span>`;
            const badgeRang = exo.rang === "optionnel"
                ? `<span class="exo-badge badge-optionnel">${t("entr.badge.optionnel")}</span>`
                : "";

            html += `
                <div class="exo ${exo.rang === "optionnel" ? "exo-optionnel" : ""}">
                    <div class="exo-tete">
                        <span class="exo-index">${i + 1}</span>
                        <div class="exo-titre">
                            <strong>${exo.nom[lg]}</strong>
                            <span class="exo-cible">${exo.cible[lg]}</span>
                            <div class="exo-badges">${badgeType}${badgeRang}</div>
                        </div>
                        <span class="exo-series">${exo.series}</span>
                    </div>

                    <p class="exo-cle"><span class="exo-cle-label">${t("entr.pointCle")}</span> ${exo.cle[lg]}</p>

                    ${schemaHtml ? `<div class="exo-schema-wrap">${schemaHtml}</div>` : ""}

                    ${exo.alts[lg].length ? `<details class="exo-alts">
                        <summary>${t("entr.alternatives")}</summary>
                        <ul>
                            ${exo.alts[lg].map(function(a) { return "<li>" + a + "</li>"; }).join("")}
                        </ul>
                    </details>` : ""}

                    <a class="exo-video" href="${rechercheYouTube(exo.yt)}" target="_blank" rel="noopener noreferrer">
                        ▶ ${t("entr.voirVideo")}
                    </a>
                </div>
            `;
        });

        html += `</div></div>`;
    });

    // Les règles transversales
    html += `<div class="entr-bloc entr-bloc-regles"><h3>${t("entr.regles")}</h3>`;
    REGLES[lg].forEach(function(r) {
        html += `<div class="entr-regle"><strong>${r.titre}</strong><p>${r.texte}</p></div>`;
    });
    html += `</div>`;

    html += `<p class="entr-avertissement">${t("entr.avertissement")}</p>`;

    return html;
}

// ===== ONGLET 2 : REPAS =====
function rendreRepas() {
    const lg = langueCourte();
    const phase = getPhaseCourante();
    const typePhase = phase ? phase.type : "prise-de-masse";
    const obj = getObjectifCourant();
    const bloc = REPAS[typePhase] ? REPAS[typePhase][lg] : REPAS["prise-de-masse"][lg];

    let html = `
        <div class="entr-bandeau">
            <div>
                <span class="entr-bandeau-label">${t("bord.phase")}</span>
                <strong>${obj ? libellePhase(obj) : "-"}</strong>
            </div>
            <p class="entr-bandeau-note">
                ${obj && obj.kcal != null
                    ? `${obj.kcal} kcal/j · P ${obj.prot} g · L ${obj.lip} g · G ${obj.gluc} g`
                    : t("repas.pasDObjectif")}
            </p>
        </div>
        <p class="repas-intro">${bloc.intro}</p>
        <div class="repas-timeline">
    `;

    bloc.repas.forEach(function(r) {
        html += `
            <div class="repas-item">
                <div class="repas-heure">${r.h}</div>
                <div class="repas-corps">
                    <div class="repas-titre">
                        <strong>${r.titre}</strong>
                        <span class="repas-kcal">${r.kcal}</span>
                    </div>
                    <p>${r.detail}</p>
                </div>
            </div>
        `;
    });

    html += `</div>`;
    html += `<div class="entr-bloc"><h3>${t("repas.principes")}</h3>
        <ul class="repas-principes">
            <li>${t("repas.p1")}</li>
            <li>${t("repas.p2")}</li>
            <li>${t("repas.p3")}</li>
            <li>${t("repas.p4")}</li>
        </ul>
    </div>`;

    return html;
}

// ===== ONGLET 3 : JOURNAL DES CHARGES =====
//
// MODÈLE DE DONNÉES (depuis nov. 2026)
// ------------------------------------
// Chaque séance de donneesProfil.entrainements :
//   { date, jourCode, jourNum, salle, lignes: [ligne, ...] }
// L'ordre du tableau `lignes` = l'ordre dans lequel les exos ont été faits.
// Une ligne :
//   slot    : id de l'exo du PROGRAMME que cette ligne remplace (l'« emplacement »)
//   id      : id de l'exo réellement fait (= slot, ou une de ses altIds)
//   val     : texte saisi, ex. "10x8, 12x8, 15x6"
//   prise   : "pronation" | "supination" | "neutre"        (facultatif)
//   grip    : id dans GRIPS — exos à la poulie uniquement  (facultatif)
//   hauteur : cran de la poulie, texte libre               (facultatif)
//   cran    : cran du siège (presse horizontale…), texte   (facultatif)
//
// L'historique (dernière perf, PB) est indexé par `id` de mouvement, tous
// jours confondus : un exo sauté la semaine dernière retrouve quand même sa
// dernière perf, et un exo présent au J1 et au J4 partage son historique.
// Une alternative a son propre id, donc son propre historique.
//
// L'ANCIEN format stockait `exos: ["60x8", ...]` indexé par la position
// dans PROGRAMME. migrerSeance() le convertit à la volée (en mémoire ; c'est
// écrit dans Firestore à la prochaine sauvegarde).
//
// PLAN PAR DÉFAUT : donneesProfil.planSeances[jourCode] = [{slot, id}, ...]
// (ordre + alternative choisie). Absent → ordre et exos du PROGRAMME.
// Réordonner / changer d'alternative ne vaut que pour la séance en cours,
// sauf si on appuie sur « Définir comme plan par défaut ».
//
// BROUILLON : la séance en cours de saisie vit dans `brouillonJournal`
// (et dans localStorage, pour survivre à un verrouillage du téléphone ou à
// un rechargement de page). Il est effacé quand la sauvegarde Firestore
// a réussi.

let brouillonJournal = null;
const optionsOuvertes = new Set();   // slots dont le panneau d'options est ouvert

// --- Migration de l'ancien format ---
// Les positions de l'ancien format se lisent avec ANCIEN_PROGRAMME_IDS
// (correspondance figée), PAS avec le PROGRAMME actuel qui a pu changer.
function migrerSeance(s) {
    if (!s) return s;
    if (!Array.isArray(s.lignes)) {
        const ids = ANCIEN_PROGRAMME_IDS[s.jourCode];
        if (!ids) return s;   // jour inconnu : on ne touche à rien
        const exos = Array.isArray(s.exos) ? s.exos : [];
        s.lignes = ids.map(function(id, i) {
            return { slot: id, id: id, val: exos[i] ? String(exos[i]) : "" };
        });
        delete s.exos;
        if (s.salle === undefined) s.salle = null;
    }
    appliquerAlias(s);
    return s;
}

// Historique rattaché à un autre id (voir ALIAS_EXOS_JOURNAL). Idempotent.
function appliquerAlias(s) {
    ALIAS_EXOS_JOURNAL.forEach(function(a) {
        if (a.jourCode && s.jourCode !== a.jourCode) return;
        const concernee = a.dates ? a.dates.indexOf(s.date) !== -1 : s.date < a.avant;
        if (!concernee) return;
        s.lignes.forEach(function(l) {
            if (l.id === a.de) l.id = a.vers;
            if (l.slot === a.de) l.slot = a.vers;
        });
    });
}

// Une séance enregistrée avec un ancien programme peut référencer un
// emplacement qui n'existe plus (ex. slot "rowing-barre" alors que l'exo
// prévu est devenu "rowing-tbar"). On la rattache à l'emplacement actuel
// qui propose cet exercice, pour ne pas afficher l'exo en double.
function reaffecterSlots(lignes, jour) {
    const slotsProg = jour.exercices.map(function(e) { return e.id; });
    lignes.forEach(function(l) {
        if (slotsProg.indexOf(l.slot) !== -1) return;
        const exo = jour.exercices.find(function(e) {
            return (e.id === l.id || (e.altIds || []).indexOf(l.id) !== -1) &&
                !lignes.some(function(x) { return x.slot === e.id; });
        });
        if (exo) l.slot = exo.id;
    });
    // Exo retiré du programme et laissé vide ce jour-là : rien à montrer
    return lignes.filter(function(l) {
        return slotsProg.indexOf(l.slot) !== -1 || (l.val && String(l.val).trim());
    });
}

function seancesJournal() {
    if (!donneesProfil) return [];
    if (!Array.isArray(donneesProfil.entrainements)) donneesProfil.entrainements = [];
    donneesProfil.entrainements.forEach(migrerSeance);
    return donneesProfil.entrainements.filter(function(s) { return s && Array.isArray(s.lignes); });
}

// Retrouve la dernière séance enregistrée pour un code de jour donné
function derniereSeance(codeJour, avantDate) {
    const candidates = seancesJournal()
        .filter(function(s) {
            return s.jourCode === codeJour && (!avantDate || s.date < avantDate);
        })
        .sort(function(a, b) { return a.date < b.date ? 1 : -1; });
    return candidates.length ? candidates[0] : null;
}

function seancePourDate(codeJour, date) {
    return seancesJournal().find(function(s) {
        return s.jourCode === codeJour && s.date === date;
    }) || null;
}

// --- Catalogue / libellés ---
function infoExo(id) {
    return (typeof EXERCICES_CATALOGUE !== "undefined" && EXERCICES_CATALOGUE[id]) || null;
}
function estPoulie(id) {
    const info = infoExo(id);
    return !!(info && info.poulie);
}
function aCran(id) {
    const info = infoExo(id);
    return !!(info && info.cran);
}
function nomExoCatalogue(id, lg) {
    const info = infoExo(id);
    return info ? info[lg] : id;
}
// Nom affiché d'une ligne : celui du PROGRAMME (avec sa consigne du jour)
// si c'est l'exo prévu, sinon le nom propre du catalogue.
function nomLigne(ligne, jour, lg) {
    if (ligne.id === ligne.slot) {
        const exo = jour.exercices.find(function(e) { return e.id === ligne.slot; });
        if (exo) return exo.nom[lg];
    }
    return nomExoCatalogue(ligne.id, lg);
}
function nomSalle(id) {
    const s = SALLES.find(function(x) { return x.id === id; });
    return s ? s.nom : (id || "");
}
function gripParId(id) {
    return GRIPS.find(function(g) { return g.id === id; }) || null;
}
function iconeGrip(id) {
    const g = gripParId(id);
    if (!g) return "";
    return `<svg class="grip-icone" viewBox="0 0 40 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${g.svg}</svg>`;
}

// Résumé court des options d'une ligne : "Pron. · [icône] · H12"
function resumeOptions(ligne, avecIcone) {
    const morceaux = [];
    if (ligne.prise) morceaux.push(t("journal.priseCourt." + ligne.prise));
    if (estPoulie(ligne.id)) {
        if (ligne.grip && gripParId(ligne.grip)) {
            morceaux.push(avecIcone
                ? `<span class="journal-grip-resume" title="${t("journal.grip." + ligne.grip)}">${iconeGrip(ligne.grip)}</span>`
                : t("journal.grip." + ligne.grip));
        }
        if (ligne.hauteur) morceaux.push(t("journal.hauteurCourt") + echapper(ligne.hauteur));
    }
    if (aCran(ligne.id) && ligne.cran) morceaux.push(t("journal.cranCourt") + echapper(ligne.cran));
    return morceaux.join(" · ");
}

// --- Analyse des séries "poids x reps" ---
// Accepte "10x8, 12x8", "12,5x8", "12.5 x 8", "10kg x 8", "+10x6" (lest),
// "-20x8" (assistance), "PDCx10" / "BWx10" (poids du corps = 0).
function analyserSeries(texte) {
    const res = [];
    if (!texte) return res;
    const re = /(pdc|bw|[+-]?\d+(?:[.,]\d+)?)\s*(?:kg)?\s*[x×*]\s*(\d+)/gi;
    let m;
    while ((m = re.exec(texte)) !== null) {
        const poids = /^(pdc|bw)$/i.test(m[1]) ? 0 : parseFloat(m[1].replace(",", "."));
        if (isNaN(poids)) continue;
        res.push({ poids: poids, reps: parseInt(m[2], 10), texte: m[0].replace(/\s+/g, "") });
    }
    return res;
}

// Meilleure série = la plus lourde ; à poids égal, le plus de reps.
function comparerSeries(a, b) {
    return (a.poids - b.poids) || (a.reps - b.reps);
}
function meilleureSerie(series) {
    let best = null;
    series.forEach(function(s) { if (!best || comparerSeries(s, best) > 0) best = s; });
    return best;
}

// Une séance est « compatible » avec la salle choisie si c'est la même salle,
// ou si l'une des deux n'est pas renseignée (séances d'avant cette fonction).
function salleCompatible(salleSeance, salleActuelle) {
    return !salleActuelle || !salleSeance || salleSeance === salleActuelle;
}

// Dernière perf d'un exo (tous jours confondus), strictement avant `avantDate`.
// Priorité à la salle sélectionnée ; sinon l'autre salle (autreSalle: true).
function dernierePerf(exoId, salle, avantDate) {
    let meme = null, autre = null;
    seancesJournal().forEach(function(s) {
        if (avantDate && s.date >= avantDate) return;
        s.lignes.forEach(function(l) {
            if (l.id !== exoId || !l.val || !String(l.val).trim()) return;
            const cand = { seance: s, ligne: l };
            if (salleCompatible(s.salle, salle)) {
                if (!meme || s.date > meme.seance.date) meme = cand;
            } else if (!autre || s.date > autre.seance.date) {
                autre = cand;
            }
        });
    });
    if (meme) { meme.autreSalle = false; return meme; }
    if (autre) { autre.autreSalle = true; return autre; }
    return null;
}

// Record personnel (série la plus lourde) avant `avantDate`, même logique de salle.
function recordPerso(exoId, salle, avantDate) {
    let meme = null, autre = null;
    seancesJournal().forEach(function(s) {
        if (avantDate && s.date >= avantDate) return;
        s.lignes.forEach(function(l) {
            if (l.id !== exoId || !l.val) return;
            const best = meilleureSerie(analyserSeries(l.val));
            if (!best) return;
            const cand = { serie: best, date: s.date, salle: s.salle };
            if (salleCompatible(s.salle, salle)) {
                if (!meme || comparerSeries(best, meme.serie) > 0) meme = cand;
            } else if (!autre || comparerSeries(best, autre.serie) > 0) {
                autre = cand;
            }
        });
    });
    if (meme) { meme.autreSalle = false; return meme; }
    if (autre) { autre.autreSalle = true; return autre; }
    return null;
}

// Salle de la séance la plus récente (pour pré-sélectionner)
function derniereSalle() {
    let best = null;
    seancesJournal().forEach(function(s) {
        if (s.salle && (!best || s.date > best.date)) best = s;
    });
    return best ? best.salle : null;
}

// --- Plan par défaut ---
function planPersoDuJour(code) {
    return (donneesProfil && donneesProfil.planSeances && Array.isArray(donneesProfil.planSeances[code]))
        ? donneesProfil.planSeances[code] : null;
}

// Plan du jour réconcilié avec le PROGRAMME : un exo retiré du programme
// disparaît, un exo ajouté apparaît à la fin, une alternative inconnue
// retombe sur l'exo prévu.
function planDuJour(jour) {
    const plan = [];
    const perso = planPersoDuJour(jour.code);
    if (perso) {
        perso.forEach(function(p) {
            // Emplacement disparu (programme modifié) : on le retrouve par l'exo choisi
            const exo = jour.exercices.find(function(e) { return e.id === p.slot; }) ||
                jour.exercices.find(function(e) {
                    return (e.id === p.id || (e.altIds || []).indexOf(p.id) !== -1) &&
                        !perso.some(function(q) { return q.slot === e.id; });
                });
            if (!exo || plan.some(function(x) { return x.slot === exo.id; })) return;
            const valide = p.id === exo.id || (exo.altIds || []).indexOf(p.id) !== -1;
            plan.push({ slot: exo.id, id: valide ? p.id : exo.id });
        });
    }
    jour.exercices.forEach(function(e) {
        if (!plan.some(function(x) { return x.slot === e.id; })) plan.push({ slot: e.id, id: e.id });
    });
    return plan;
}

// Reprend prise / poignée / hauteur / cran de la dernière fois sur cet exo
function preremplirOptions(ligne, salle, date) {
    const prec = dernierePerf(ligne.id, salle, date);
    ligne.prise = (prec && prec.ligne.prise) || null;
    ligne.grip = (prec && prec.ligne.grip) || null;
    ligne.hauteur = (prec && prec.ligne.hauteur) || null;
    ligne.cran = (prec && prec.ligne.cran) || null;
    return ligne;
}

// --- Brouillon ---
function cleBrouillon(code, date) {
    return "fittrack-journal-brouillon|" + (profilActuel || "") + "|" + code + "|" + date;
}
function lireBrouillonLocal(cle) {
    try {
        const s = localStorage.getItem(cle);
        return s ? JSON.parse(s) : null;
    } catch (e) { return null; }
}
function ecrireBrouillonLocal() {
    if (!brouillonJournal) return;
    try {
        localStorage.setItem(brouillonJournal.cle, JSON.stringify({
            salle: brouillonJournal.salle,
            lignes: brouillonJournal.lignes
        }));
    } catch (e) { /* stockage indisponible : le brouillon reste en mémoire */ }
}
function effacerBrouillonLocal(cle) {
    try { localStorage.removeItem(cle); } catch (e) { /* rien */ }
}

function copierLigne(l) {
    return {
        slot: l.slot || l.id,
        id: l.id || l.slot,
        val: l.val ? String(l.val) : "",
        prise: l.prise || null,
        grip: l.grip || null,
        hauteur: l.hauteur || null,
        cran: l.cran || null,
        optsManuelles: !!l.optsManuelles
    };
}

// Ajoute à la fin les emplacements du plan absents de la liste
function completerAvecPlan(lignes, jour, salle, date) {
    planDuJour(jour).forEach(function(p) {
        if (!lignes.some(function(l) { return l.slot === p.slot; })) {
            lignes.push(preremplirOptions({ slot: p.slot, id: p.id, val: "" }, salle, date));
        }
    });
    return lignes;
}

function obtenirBrouillon(jour, date) {
    const cle = cleBrouillon(jour.code, date);
    if (brouillonJournal && brouillonJournal.cle === cle) return brouillonJournal;

    const local = lireBrouillonLocal(cle);
    if (local && Array.isArray(local.lignes) && local.lignes.length) {
        brouillonJournal = {
            cle: cle, salle: local.salle || null,
            lignes: reaffecterSlots(local.lignes.map(copierLigne), jour),
            modifie: true, restaure: true
        };
        return brouillonJournal;
    }

    const seance = seancePourDate(jour.code, date);
    if (seance) {
        const salle = seance.salle || null;
        brouillonJournal = {
            cle: cle, salle: salle,
            lignes: completerAvecPlan(reaffecterSlots(seance.lignes.map(copierLigne), jour), jour, salle, date),
            modifie: false, restaure: false
        };
        return brouillonJournal;
    }

    const salle = derniereSalle();
    brouillonJournal = {
        cle: cle, salle: salle,
        lignes: completerAvecPlan([], jour, salle, date),
        modifie: false, restaure: false
    };
    return brouillonJournal;
}

function marquerModifie() {
    if (!brouillonJournal) return;
    brouillonJournal.modifie = true;
    ecrireBrouillonLocal();
    const zone = document.querySelector("#journal-confirmation");
    if (zone) zone.textContent = t("journal.nonEnregistre");
}

function ligneDuBrouillon(slot) {
    if (!brouillonJournal) return null;
    return brouillonJournal.lignes.find(function(l) { return l.slot === slot; }) || null;
}

function jourActif() {
    return PROGRAMME.find(function(j) { return j.jour === jourJournalActif; }) || null;
}
function dateJournal() {
    const el = document.querySelector("#journal-date");
    return (el && el.value) ? el.value : isoAujourdhui();
}

// --- Rendu ---
function rendreLigneJournal(ligne, jour, lg, salle, date) {
    const exoProg = jour.exercices.find(function(e) { return e.id === ligne.slot; });
    const series = exoProg ? exoProg.series : "";
    const slot = echapper(ligne.slot);

    // Nom : liste déroulante si l'emplacement a des alternatives
    const choix = exoProg ? [exoProg.id].concat(exoProg.altIds || []) : [ligne.id];
    if (choix.indexOf(ligne.id) === -1) choix.push(ligne.id);
    let nomHtml;
    if (choix.length > 1) {
        nomHtml = `<select class="journal-exo-select" data-choix-exo="${slot}" title="${t("journal.choisirAlt")}">` +
            choix.map(function(id) {
                const libelle = (exoProg && id === exoProg.id) ? exoProg.nom[lg] : nomExoCatalogue(id, lg);
                return `<option value="${echapper(id)}" ${id === ligne.id ? "selected" : ""}>${echapper(libelle)}</option>`;
            }).join("") + `</select>`;
    } else {
        nomHtml = `<strong class="journal-exo-nom">${echapper(nomLigne(ligne, jour, lg))}</strong>`;
    }
    const estAlt = ligne.id !== ligne.slot;

    // Dernière perf + PB
    const prec = dernierePerf(ligne.id, salle, date);
    const pb = recordPerso(ligne.id, salle, date);
    let histo = "";
    if (prec) {
        const ctx = resumeOptions(prec.ligne, true);
        histo += `<span class="journal-prec">
            <span class="journal-histo-label">${t("journal.prec")} ${formaterDate(prec.seance.date)}</span>
            <span class="journal-precedent-val">${echapper(prec.ligne.val)}</span>
            ${ctx ? `<span class="journal-ctx">${ctx}</span>` : ""}
            ${prec.autreSalle ? `<span class="journal-badge-salle" title="${t("journal.autreSalleTitre")}">📍${echapper(nomSalle(prec.seance.salle))}</span>` : ""}
        </span>`;
    } else {
        histo += `<span class="journal-prec journal-precedent-vide">${t("journal.jamaisFait")}</span>`;
    }
    if (pb) {
        histo += `<span class="journal-pb" title="${t("journal.pbTitre", echapper(pb.serie.texte), formaterDate(pb.date))}">
            🏆 ${t("journal.pb")} <strong>${echapper(pb.serie.texte)}</strong>
            ${pb.autreSalle ? `<span class="journal-badge-salle">📍${echapper(nomSalle(pb.salle))}</span>` : ""}
        </span>`;
    }

    // Bouton d'options : affiche le résumé des choix courants
    const ouvert = optionsOuvertes.has(ligne.slot);
    const resume = resumeOptions(ligne, true);

    let panneau = "";
    if (ouvert) {
        panneau += `<div class="journal-opts">
            <div class="journal-opt-groupe">
                <span class="journal-opt-label">${t("journal.prise")}</span>
                <div class="journal-chips">
                    ${PRISES.map(function(p) {
                        return `<button type="button" class="journal-chip ${ligne.prise === p ? "actif" : ""}" data-prise="${p}" data-slot="${slot}">${t("journal.prise." + p)}</button>`;
                    }).join("")}
                </div>
            </div>`;
        if (estPoulie(ligne.id)) {
            panneau += `
            <div class="journal-opt-groupe">
                <span class="journal-opt-label">${t("journal.poignee")}</span>
                <div class="journal-chips journal-chips-grips">
                    ${GRIPS.map(function(g) {
                        return `<button type="button" class="journal-chip journal-chip-grip ${ligne.grip === g.id ? "actif" : ""}" data-grip="${g.id}" data-slot="${slot}">${iconeGrip(g.id)}<span>${t("journal.grip." + g.id)}</span></button>`;
                    }).join("")}
                </div>
            </div>
            <label class="journal-opt-groupe journal-opt-hauteur">
                <span class="journal-opt-label">${t("journal.hauteur")}</span>
                <input type="text" inputmode="numeric" class="journal-hauteur" data-slot="${slot}"
                       value="${echapper(ligne.hauteur || "")}" placeholder="${t("journal.hauteurPlaceholder")}" maxlength="10">
            </label>`;
        }
        if (aCran(ligne.id)) {
            panneau += `
            <label class="journal-opt-groupe journal-opt-hauteur">
                <span class="journal-opt-label">${t("journal.cran")}</span>
                <input type="text" inputmode="numeric" class="journal-cran" data-slot="${slot}"
                       value="${echapper(ligne.cran || "")}" placeholder="${t("journal.cranPlaceholder")}" maxlength="10">
            </label>`;
        }
        panneau += `</div>`;
    }

    // Nouveau PB pendant la saisie ?
    const bestSaisie = meilleureSerie(analyserSeries(ligne.val));
    const nouveauPb = !!(pb && !pb.autreSalle && bestSaisie && comparerSeries(bestSaisie, pb.serie) > 0);

    return `
        <div class="journal-ligne ${estAlt ? "journal-ligne-alt" : ""} ${ligne.val ? "journal-ligne-remplie" : ""}" data-slot="${slot}">
            <button type="button" class="journal-poignee" aria-label="${t("journal.deplacer")}" title="${t("journal.deplacer")}">⠿</button>
            <div class="journal-corps">
                <div class="journal-entete">
                    ${nomHtml}
                    <span class="journal-series">${series}</span>
                </div>
                <div class="journal-histo">${histo}</div>
                <div class="journal-saisie">
                    <input type="text" class="journal-input" data-slot="${slot}"
                           value="${echapper(ligne.val)}" autocomplete="off"
                           placeholder="${t("journal.placeholder")}">
                    <button type="button" class="journal-opts-btn ${ouvert ? "ouvert" : ""} ${resume ? "rempli" : ""}" data-toggle-opts="${slot}" aria-expanded="${ouvert}" title="${t("journal.options")}">
                        ${resume ? `<span class="journal-opts-resume">${resume}</span>` : ""}<span class="journal-opts-roue">⚙</span>
                    </button>
                </div>
                <span class="journal-nouveau-pb" ${nouveauPb ? "" : "hidden"}>${t("journal.nouveauPb")}</span>
                ${panneau}
            </div>
        </div>
    `;
}

function rendreJournal() {
    const lg = langueCourte();
    const jour = jourActif();
    if (!jour) return "";

    const dateSaisie = dateJournal();
    const brouillon = obtenirBrouillon(jour, dateSaisie);
    const precedente = derniereSeance(jour.code, dateSaisie);
    const planPerso = !!planPersoDuJour(jour.code);

    let html = `
        <div class="journal-controles">
            <label>
                <span>${t("journal.date")}</span>
                <input type="date" id="journal-date" value="${dateSaisie}">
            </label>
            <div class="journal-jours">
    `;
    PROGRAMME.forEach(function(j) {
        html += `<button type="button" class="journal-jour-btn ${j.jour === jourJournalActif ? "actif" : ""}" data-journal-jour="${j.jour}">J${j.jour}</button>`;
    });
    html += `</div></div>`;

    html += `<div class="journal-salles"><span class="journal-salles-label">${t("journal.salle")}</span>`;
    SALLES.forEach(function(s) {
        html += `<button type="button" class="journal-salle-btn ${brouillon.salle === s.id ? "actif" : ""}" data-salle="${s.id}">${echapper(s.nom)}</button>`;
    });
    html += `</div>`;

    html += `<h3 class="journal-titre">${jour.nom[lg]}${planPerso ? ` <span class="journal-plan-badge">${t("journal.planPerso")}</span>` : ""}</h3>`;

    if (precedente) {
        html += `<p class="journal-ref">${t("journal.derniereSeance")} <strong>${formaterDate(precedente.date)}</strong> — ${t("journal.objectifBattre")}</p>`;
    } else {
        html += `<p class="journal-ref">${t("journal.premiereFois")}</p>`;
    }

    if (brouillon.restaure) {
        html += `<p class="journal-brouillon">${t("journal.brouillonRestaure")}
            <button type="button" class="journal-lien" id="btn-journal-abandonner">${t("journal.brouillonAbandonner")}</button></p>`;
    }

    html += `<div class="journal-liste" id="journal-liste">`;
    brouillon.lignes.forEach(function(ligne) {
        html += rendreLigneJournal(ligne, jour, lg, brouillon.salle, dateSaisie);
    });
    html += `</div>`;

    html += `
        <div class="journal-actions">
            <button type="button" id="btn-journal-sauver">${t("journal.sauver")}</button>
            <button type="button" id="btn-journal-strava" class="journal-btn-secondaire">${t("journal.copierStrava")}</button>
            <span id="journal-confirmation" class="journal-confirmation">${brouillon.modifie ? t("journal.nonEnregistre") : ""}</span>
        </div>
        <div class="journal-plan-actions">
            <button type="button" class="journal-lien" id="btn-journal-plan">${t("journal.planDefaut")}</button>
            ${planPerso ? `<button type="button" class="journal-lien" id="btn-journal-plan-reset">${t("journal.planReset")}</button>` : ""}
        </div>
        ${rendreHistorique(lg, jour.code, dateSaisie)}
        <p class="journal-aide">${t("journal.aide")}</p>
    `;

    return html;
}

// --- Bloc « Dernières séances » (replié par défaut) ---
// Toutes les séances enregistrées, tous jours confondus, la plus récente en
// haut. Un tap ouvre la séance dans le journal ; 📋 copie sa description
// Strava sans avoir à l'ouvrir.
let historiqueOuvert = false;
let historiqueTout = false;
const HISTORIQUE_NB = 10;

function libelleCourtJour(jourCode, jourNum, lg) {
    const jour = PROGRAMME.find(function(j) { return j.code === jourCode; });
    const prefixe = (lg === "en" ? "D" : "J") + (jourNum || (jour ? jour.jour : "?"));
    return jour ? prefixe + " · " + jour.nom[lg].split(" · ")[0] : prefixe;
}

function seancesTriees() {
    return seancesJournal().slice().sort(function(a, b) {
        if (a.date !== b.date) return a.date < b.date ? 1 : -1;
        return (a.jourNum || 0) - (b.jourNum || 0);
    });
}

function rendreHistorique(lg, codeActif, dateActive) {
    const toutes = seancesTriees();
    const visibles = historiqueTout ? toutes : toutes.slice(0, HISTORIQUE_NB);

    let html = `<details class="journal-historique" id="journal-historique" ${historiqueOuvert ? "open" : ""}>
        <summary>${t("journal.historique")} <span class="journal-historique-nb">(${toutes.length})</span></summary>`;

    if (!toutes.length) {
        html += `<p class="journal-historique-vide">${t("journal.historiqueVide")}</p></details>`;
        return html;
    }

    html += `<ul class="journal-historique-liste">`;
    visibles.forEach(function(s) {
        const nbRemplis = s.lignes.filter(function(l) { return l.val && String(l.val).trim(); }).length;
        const actif = s.jourCode === codeActif && s.date === dateActive;
        const infos = [t("journal.nbExos", nbRemplis)];
        if (s.salle) infos.push(echapper(nomSalle(s.salle)));
        html += `<li class="journal-historique-ligne ${actif ? "actif" : ""}">
            <button type="button" class="journal-historique-ouvrir" data-ouvrir-seance="${echapper(s.date)}|${echapper(s.jourCode)}">
                <span class="journal-historique-date">${formaterDate(s.date)}</span>
                <span class="journal-historique-jour">${echapper(libelleCourtJour(s.jourCode, s.jourNum, lg))}</span>
                <span class="journal-historique-infos">${infos.join(" · ")}</span>
            </button>
            <button type="button" class="journal-historique-copier" data-copier-seance="${echapper(s.date)}|${echapper(s.jourCode)}" title="${t("journal.copierStrava")}" aria-label="${t("journal.copierStrava")}">📋</button>
        </li>`;
    });
    html += `</ul>`;

    if (toutes.length > HISTORIQUE_NB) {
        html += `<button type="button" class="journal-lien" id="btn-historique-tout">${historiqueTout ? t("journal.historiqueMoins") : t("journal.historiqueTout", toutes.length)}</button>`;
    }
    html += `</details>`;
    return html;
}

function trouverSeance(cle) {
    const morceaux = String(cle).split("|");
    return seancesJournal().find(function(s) { return s.date === morceaux[0] && s.jourCode === morceaux[1]; }) || null;
}

function ouvrirSeance(cle) {
    const s = trouverSeance(cle);
    if (!s) return;
    const jour = PROGRAMME.find(function(j) { return j.code === s.jourCode; });
    if (!jour) return;
    jourJournalActif = jour.jour;
    const champ = document.querySelector("#journal-date");
    if (champ) champ.value = s.date;
    optionsOuvertes.clear();
    rafraichirEntrainement();
    const titre = document.querySelector(".journal-titre");
    if (titre) titre.scrollIntoView({ behavior: "smooth", block: "start" });
}

// --- Description Strava (copier-coller) ---
// Toujours en ANGLAIS, quelle que soit la langue de l'app. Une ligne par
// exo rempli, dans l'ordre de la séance, séparées par une ligne vide :
//   Barbell bench press: 60kg x 8, 62.5kg x 8, 65kg x 6
// Pas de synchro automatique : l'API Strava exige un abonnement payant
// depuis juin 2026, donc on colle le texte à la main dans l'activité.
function formaterPoidsStrava(poids) {
    if (poids === 0) return "BW";   // PDC / poids du corps
    // 12,5 → "12.5kg" ; -20 (assistance) → "-20kg"
    return String(Math.round(poids * 100) / 100) + "kg";
}

function seriesPourStrava(val) {
    const series = analyserSeries(val);
    // Saisie non reconnue (ex. "3 tours de 1 min") : on recopie le texte tel quel
    if (!series.length) return String(val).trim();
    return series.map(function(s) {
        const lest = /^\+/.test(s.texte) ? "+" : "";
        return lest + formaterPoidsStrava(s.poids) + " x " + s.reps;
    }).join(", ");
}

function descriptionStrava(lignes) {
    return lignes
        .filter(function(l) { return l.val && String(l.val).trim(); })
        .map(function(l) { return nomExoCatalogue(l.id, "en") + ": " + seriesPourStrava(l.val); })
        .join("\n\n");
}

// Presse-papiers : API moderne (https / localhost), sinon l'ancienne méthode
function copierTexte(texte) {
    if (navigator.clipboard && window.isSecureContext) {
        return navigator.clipboard.writeText(texte).catch(function() { return copierTexteAncien(texte); });
    }
    return copierTexteAncien(texte);
}
function copierTexteAncien(texte) {
    return new Promise(function(ok, ko) {
        const zone = document.createElement("textarea");
        zone.value = texte;
        zone.setAttribute("readonly", "");
        zone.style.position = "fixed";
        zone.style.opacity = "0";
        document.body.appendChild(zone);
        zone.select();
        let reussi = false;
        try { reussi = document.execCommand("copy"); } catch (e) { reussi = false; }
        document.body.removeChild(zone);
        if (reussi) ok(); else ko(new Error("copie refusée"));
    });
}

// Sans argument : la séance affichée dans le journal (même non enregistrée).
// Avec des lignes : une séance de l'historique.
function copierDescriptionStrava(lignesSeance) {
    let lignes = lignesSeance;
    if (!lignes) {
        const jour = jourActif();
        if (!jour) return;
        lignes = obtenirBrouillon(jour, dateJournal()).lignes;
    }
    const texte = descriptionStrava(lignes);
    if (!texte) {
        afficherInfo(t("journal.copieVideTitre"), t("journal.copieVide"), "erreur");
        return;
    }
    copierTexte(texte)
        .then(function() {
            const zone = document.querySelector("#journal-confirmation");
            if (zone) {
                zone.textContent = t("journal.copieOk");
                zone.classList.add("journal-confirmation-ok");
                setTimeout(function() {
                    zone.classList.remove("journal-confirmation-ok");
                    zone.textContent = (brouillonJournal && brouillonJournal.modifie) ? t("journal.nonEnregistre") : "";
                }, 2500);
            }
        })
        .catch(function() {
            // Dernier recours : afficher le texte pour une copie manuelle
            afficherInfo(t("journal.copieEchecTitre"),
                t("journal.copieEchecTexte") + `<pre class="journal-strava-texte">${echapper(texte)}</pre>`, "erreur");
        });
}

// --- Sauvegardes ---
function sauverSeance() {
    if (!donneesProfil) return;
    if (!Array.isArray(donneesProfil.entrainements)) donneesProfil.entrainements = [];

    const jour = jourActif();
    if (!jour) return;
    const date = dateJournal();
    if (!date) return;
    const brouillon = obtenirBrouillon(jour, date);

    // Objets propres pour Firestore (pas de undefined, pas de champ d'UI)
    const lignes = brouillon.lignes.map(function(l) {
        const o = { slot: l.slot, id: l.id, val: (l.val || "").trim() };
        if (l.prise) o.prise = l.prise;
        if (estPoulie(l.id)) {
            if (l.grip) o.grip = l.grip;
            if (l.hauteur && String(l.hauteur).trim()) o.hauteur = String(l.hauteur).trim();
        }
        if (aCran(l.id) && l.cran && String(l.cran).trim()) o.cran = String(l.cran).trim();
        return o;
    });
    const nbRemplis = lignes.filter(function(l) { return l.val.length > 0; }).length;

    const existante = donneesProfil.entrainements.findIndex(function(s) {
        return s.jourCode === jour.code && s.date === date;
    });

    let resume;
    const lg = langueCourte();

    if (nbRemplis === 0) {
        // Séance vidée → on supprime l'enregistrement
        if (existante !== -1) donneesProfil.entrainements.splice(existante, 1);
        resume = t("journal.resumeVide", formaterDate(date));
    } else if (existante !== -1) {
        const s = donneesProfil.entrainements[existante];
        s.lignes = lignes;
        s.salle = brouillon.salle || null;
        delete s.exos;
        resume = t("journal.resumeMaj", jour.nom[lg], formaterDate(date), nbRemplis);
    } else {
        donneesProfil.entrainements.push({
            date: date,
            jourCode: jour.code,
            jourNum: jour.jour,
            salle: brouillon.salle || null,
            lignes: lignes
        });
        resume = t("journal.resumeNouveau", jour.nom[lg], formaterDate(date), nbRemplis);
    }

    const cle = brouillon.cle;
    sauverProfilEtConfirmer(resume, t("journal.okTitre"), function() {
        // Écriture confirmée : le brouillon n'a plus lieu d'être
        effacerBrouillonLocal(cle);
        if (brouillonJournal && brouillonJournal.cle === cle) brouillonJournal = null;
    });
}

function definirPlanParDefaut() {
    const jour = jourActif();
    if (!jour || !donneesProfil) return;
    const brouillon = obtenirBrouillon(jour, dateJournal());
    if (!donneesProfil.planSeances || typeof donneesProfil.planSeances !== "object") donneesProfil.planSeances = {};
    donneesProfil.planSeances[jour.code] = brouillon.lignes.map(function(l) { return { slot: l.slot, id: l.id }; });
    sauverProfilEtConfirmer(t("journal.planOkTexte", "J" + jour.jour), t("journal.planOkTitre"));
}

function reinitialiserPlan() {
    const jour = jourActif();
    if (!jour || !donneesProfil || !donneesProfil.planSeances) return;
    delete donneesProfil.planSeances[jour.code];
    // Une séance pas encore commencée reprend tout de suite l'ordre du programme
    if (brouillonJournal && !brouillonJournal.modifie && !seancePourDate(jour.code, dateJournal())) {
        brouillonJournal = null;
    }
    sauverProfilEtConfirmer(t("journal.planResetTexte", "J" + jour.jour), t("journal.planOkTitre"));
}

function sauverProfilEtConfirmer(resume, titreOk, siSucces) {
    const zone = document.querySelector("#journal-confirmation");
    const btn = document.querySelector("#btn-journal-sauver");

    // Pendant l'écriture : on désactive le bouton pour éviter le double clic
    if (btn) { btn.disabled = true; btn.textContent = t("journal.enregistrement"); }
    if (zone) zone.textContent = "";

    // ⚠️ L'ancienne version affichait "✓ enregistré" AVANT même de savoir si
    // l'écriture Firestore avait réussi : en cas de coupure réseau, on voyait
    // une confirmation mensongère. On attend maintenant la vraie réponse.
    sauvegarderProfilActuelAsync()
        .then(function() {
            if (siSucces) siSucces();
            rafraichirEntrainement();
            afficherInfo(titreOk || t("journal.okTitre"), resume || t("journal.okTexte"), "succes");
        })
        .catch(function(err) {
            console.error("Journal : échec de la sauvegarde", err);
            rafraichirEntrainement();
            afficherInfo(t("journal.koTitre"), t("journal.koTexte") + " (" + (err && err.message ? err.message : "erreur inconnue") + ")", "erreur");
        })
        .then(function() {
            const b = document.querySelector("#btn-journal-sauver");
            if (b) { b.disabled = false; b.textContent = t("journal.sauver"); }
        });
}

// ===== RENDU GLOBAL =====
function rafraichirEntrainement() {
    const zone = document.querySelector("#entrainement-contenu");
    if (!zone) return;

    if (!donneesProfil) {
        zone.innerHTML = "";
        brouillonJournal = null;
        return;
    }

    if (ongletEntrainement === "programme") {
        zone.innerHTML = rendreProgramme();
    } else if (ongletEntrainement === "repas") {
        zone.innerHTML = rendreRepas();
    } else {
        zone.innerHTML = rendreJournal();
    }

    // Marquer l'onglet actif
    document.querySelectorAll(".entr-onglet").forEach(function(btn) {
        btn.classList.toggle("actif", btn.getAttribute("data-onglet") === ongletEntrainement);
    });
}

// ===== ÉVÉNEMENTS =====
document.addEventListener("click", function(e) {
    // Changement d'onglet
    const onglet = e.target.closest(".entr-onglet");
    if (onglet) {
        ongletEntrainement = onglet.getAttribute("data-onglet");
        rafraichirEntrainement();
        return;
    }

    // Ouvrir / fermer une journée du programme
    const entete = e.target.closest("[data-toggle-jour]");
    if (entete) {
        const carte = entete.closest(".entr-jour");
        if (carte) carte.classList.toggle("ouvert");
        return;
    }

    // Changer de jour dans le journal
    const btnJour = e.target.closest("[data-journal-jour]");
    if (btnJour) {
        jourJournalActif = parseInt(btnJour.getAttribute("data-journal-jour"), 10);
        optionsOuvertes.clear();
        rafraichirEntrainement();
        return;
    }

    // Choix de la salle
    const btnSalle = e.target.closest("[data-salle]");
    if (btnSalle && brouillonJournal) {
        const salle = btnSalle.getAttribute("data-salle");
        brouillonJournal.salle = (brouillonJournal.salle === salle) ? null : salle;
        // Les exos pas encore faits reprennent les options de la dernière
        // fois DANS CETTE SALLE (sauf si tu les as déjà réglées à la main)
        const date = dateJournal();
        brouillonJournal.lignes.forEach(function(l) {
            if (!l.val && !l.optsManuelles) preremplirOptions(l, brouillonJournal.salle, date);
        });
        marquerModifie();
        rafraichirEntrainement();
        return;
    }

    // Ouvrir / fermer le panneau d'options d'un exo
    const btnOpts = e.target.closest("[data-toggle-opts]");
    if (btnOpts) {
        const slot = btnOpts.getAttribute("data-toggle-opts");
        if (optionsOuvertes.has(slot)) optionsOuvertes.delete(slot); else optionsOuvertes.add(slot);
        rafraichirEntrainement();
        return;
    }

    // Prise / poignée (re-cliquer désélectionne)
    const chip = e.target.closest("[data-prise], [data-grip]");
    if (chip) {
        const ligne = ligneDuBrouillon(chip.getAttribute("data-slot"));
        if (!ligne) return;
        const champ = chip.hasAttribute("data-prise") ? "prise" : "grip";
        const valeur = chip.getAttribute("data-" + champ);
        ligne[champ] = (ligne[champ] === valeur) ? null : valeur;
        ligne.optsManuelles = true;
        marquerModifie();
        rafraichirEntrainement();
        return;
    }

    if (e.target.closest("#btn-journal-sauver")) { sauverSeance(); return; }
    if (e.target.closest("#btn-journal-strava")) { copierDescriptionStrava(); return; }

    // Bloc « Dernières séances »
    const btnOuvrir = e.target.closest("[data-ouvrir-seance]");
    if (btnOuvrir) { ouvrirSeance(btnOuvrir.getAttribute("data-ouvrir-seance")); return; }
    const btnCopier = e.target.closest("[data-copier-seance]");
    if (btnCopier) {
        const s = trouverSeance(btnCopier.getAttribute("data-copier-seance"));
        if (s) copierDescriptionStrava(s.lignes);
        return;
    }
    if (e.target.closest("#btn-historique-tout")) {
        historiqueTout = !historiqueTout;
        rafraichirEntrainement();
        return;
    }
    if (e.target.closest("#btn-journal-plan")) { definirPlanParDefaut(); return; }
    if (e.target.closest("#btn-journal-plan-reset")) { reinitialiserPlan(); return; }

    if (e.target.closest("#btn-journal-abandonner") && brouillonJournal) {
        effacerBrouillonLocal(brouillonJournal.cle);
        brouillonJournal = null;
        rafraichirEntrainement();
    }
});

// Saisie au fil de la séance : on met à jour le brouillon SANS re-rendre
// (sinon le clavier du téléphone se fermerait à chaque touche).
document.addEventListener("input", function(e) {
    const cible = e.target;
    if (!cible || !cible.classList) return;

    if (cible.classList.contains("journal-input")) {
        const ligne = ligneDuBrouillon(cible.getAttribute("data-slot"));
        if (!ligne) return;
        ligne.val = cible.value;
        marquerModifie();

        // Indicateur « nouveau PB » en direct
        const bloc = cible.closest(".journal-ligne");
        const badge = bloc ? bloc.querySelector(".journal-nouveau-pb") : null;
        if (badge) {
            const pb = recordPerso(ligne.id, brouillonJournal.salle, dateJournal());
            const best = meilleureSerie(analyserSeries(ligne.val));
            badge.hidden = !(pb && !pb.autreSalle && best && comparerSeries(best, pb.serie) > 0);
        }
        if (bloc) bloc.classList.toggle("journal-ligne-remplie", !!ligne.val.trim());
        return;
    }

    if (cible.classList.contains("journal-hauteur") || cible.classList.contains("journal-cran")) {
        const ligne = ligneDuBrouillon(cible.getAttribute("data-slot"));
        if (!ligne) return;
        ligne[cible.classList.contains("journal-cran") ? "cran" : "hauteur"] = cible.value.trim() || null;
        ligne.optsManuelles = true;
        marquerModifie();
    }
});

document.addEventListener("change", function(e) {
    // Changement de date dans le journal → recharger les valeurs
    if (e.target && e.target.id === "journal-date") {
        optionsOuvertes.clear();
        rafraichirEntrainement();
        return;
    }

    // Alternative choisie pour un emplacement
    if (e.target && e.target.hasAttribute && e.target.hasAttribute("data-choix-exo")) {
        const ligne = ligneDuBrouillon(e.target.getAttribute("data-choix-exo"));
        if (!ligne || !brouillonJournal) return;
        ligne.id = e.target.value;
        ligne.optsManuelles = false;
        preremplirOptions(ligne, brouillonJournal.salle, dateJournal());
        marquerModifie();
        rafraichirEntrainement();
        return;
    }

    // Hauteur de poulie / cran validé → rafraîchir le résumé du bouton d'options
    if (e.target && e.target.classList && (e.target.classList.contains("journal-hauteur") || e.target.classList.contains("journal-cran"))) {
        rafraichirEntrainement();
    }
});

// ===== RÉORDONNER LES EXOS (glisser-déposer, souris ET tactile) =====
// L'API HTML5 drag & drop ne marche pas au doigt sur mobile : on utilise les
// Pointer Events sur la poignée ⠿. La ligne suit le doigt, les autres se
// décalent pour montrer où elle va tomber ; au lâcher on réordonne le brouillon.
let glisse = null;

document.addEventListener("pointerdown", function(e) {
    const poignee = e.target.closest(".journal-poignee");
    if (!poignee || !brouillonJournal) return;
    const ligne = poignee.closest(".journal-ligne");
    const liste = ligne ? ligne.parentElement : null;
    if (!liste) return;
    e.preventDefault();

    const lignes = Array.from(liste.querySelectorAll(".journal-ligne"));
    const scrollY0 = window.scrollY;
    glisse = {
        ligne: ligne,
        lignes: lignes,
        // Positions en coordonnées de PAGE (le défilement auto les décale sinon)
        milieux: lignes.map(function(l) { const r = l.getBoundingClientRect(); return r.top + scrollY0 + r.height / 2; }),
        hauteur: ligne.getBoundingClientRect().height,
        index: lignes.indexOf(ligne),
        cible: lignes.indexOf(ligne),
        debutY: e.clientY + scrollY0,
        dernierY: e.clientY
    };
    try { poignee.setPointerCapture(e.pointerId); } catch (err) { /* rien */ }
    ligne.classList.add("en-deplacement");
    document.body.classList.add("journal-glisse");
});

function suivreGlisse(clientY) {
    if (!glisse) return;
    const pageY = clientY + window.scrollY;
    const dy = pageY - glisse.debutY;
    glisse.ligne.style.transform = "translateY(" + dy + "px)";

    const centre = glisse.milieux[glisse.index] + dy;
    let cible = glisse.index;
    glisse.milieux.forEach(function(m, i) {
        if (i < glisse.index && centre < m) cible = Math.min(cible, i);
        if (i > glisse.index && centre > m) cible = Math.max(cible, i);
    });
    glisse.cible = cible;

    glisse.lignes.forEach(function(l, i) {
        if (i === glisse.index) return;
        let decalage = 0;
        if (glisse.index < cible && i > glisse.index && i <= cible) decalage = -glisse.hauteur;
        if (glisse.index > cible && i < glisse.index && i >= cible) decalage = glisse.hauteur;
        l.style.transform = decalage ? "translateY(" + decalage + "px)" : "";
    });
}

document.addEventListener("pointermove", function(e) {
    if (!glisse) return;
    e.preventDefault();
    glisse.dernierY = e.clientY;
    // Défilement automatique près des bords de l'écran
    const marge = 70;
    if (e.clientY < marge) window.scrollBy(0, -14);
    else if (e.clientY > window.innerHeight - marge) window.scrollBy(0, 14);
    suivreGlisse(e.clientY);
}, { passive: false });

function finirGlisse() {
    if (!glisse) return;
    const g = glisse;
    glisse = null;
    document.body.classList.remove("journal-glisse");
    g.lignes.forEach(function(l) { l.style.transform = ""; l.classList.remove("en-deplacement"); });
    if (g.cible !== g.index && brouillonJournal) {
        const deplacee = brouillonJournal.lignes.splice(g.index, 1)[0];
        brouillonJournal.lignes.splice(g.cible, 0, deplacee);
        marquerModifie();
        rafraichirEntrainement();
    }
}
document.addEventListener("pointerup", finirGlisse);
document.addEventListener("pointercancel", finirGlisse);

// Mémoriser si le bloc « Dernières séances » est ouvert (l'événement toggle
// ne remonte pas : écoute en phase de capture)
document.addEventListener("toggle", function(e) {
    if (e.target && e.target.id === "journal-historique") historiqueOuvert = e.target.open;
}, true);
