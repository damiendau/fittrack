// ===== PROGRAMME D'ENTRAÎNEMENT — DONNÉES =====
//
// POURQUOI CE SPLIT
// -----------------
// L'ancien programme (J1 pecs/biceps, J2 dos/trapèzes, J3 épaules/triceps,
// J4 jambes, en rotation continue sur 5 séances) donnait 1,25 séance par
// groupe musculaire par semaine, et les jambes seulement tous les 5-6 jours.
// La fréquence optimale pour l'hypertrophie est de 2x/semaine par groupe.
//
// Le nouveau split est FIXE sur la semaine (lundi → vendredi, repos
// samedi/dimanche) et donne : pecs 2x, dos 2x, épaules 3x, bras 2x,
// jambes 2x (quadriceps et ischios séparés), abdos 2x.
//
// LES VIDÉOS
// ----------
// Les liens pointent vers une RECHERCHE YouTube, pas vers une vidéo précise :
// un identifiant de vidéo peut disparaître, une recherche non. Les schémas
// SVG sont des aide-mémoires de la trajectoire, pas des références de forme —
// pour ça, regarde la vidéo.

function rechercheYouTube(requete) {
    return "https://www.youtube.com/results?search_query=" + encodeURIComponent(requete);
}

// ===== ÉCHAUFFEMENT =====
const ECHAUFFEMENT = {
    fr: {
        titre: "Échauffement",
        bulk: "6-8 min de tapis (5 min à 6:30, puis 2-3 min à 5:50) + 2 séries d'approche légères sur le premier exercice. Pendant la prise de masse, 15 min de tapis mangent une part trop grosse de la séance : récupère ces 8 minutes sur un exercice supplémentaire.",
        seche: "15 min de tapis (5 min à 6:30, puis 10 min à 5:50, ou 8 min à 5:50 + 2 min à 4:00) + 2 séries d'approche. Pendant la sèche, garde le volume de cardio : c'est lui qui creuse le déficit sans toucher aux calories.",
        approche: "Séries d'approche : sur le 1er exercice lourd, fais 1 série à 50 % du poids de travail (8 reps) puis 1 série à 75 % (4 reps). Ça ne compte pas dans les séries de travail."
    },
    en: {
        titre: "Warm-up",
        bulk: "6-8 min treadmill (5 min at 6:30, then 2-3 min at 5:50) + 2 light ramp-up sets on the first exercise. During a bulk, 15 min of treadmill eats too much of the session: spend those 8 minutes on an extra exercise instead.",
        seche: "15 min treadmill (5 min at 6:30, then 10 min at 5:50, or 8 min at 5:50 + 2 min at 4:00) + 2 ramp-up sets. During a cut, keep the cardio volume: it is what widens the deficit without touching calories.",
        approche: "Ramp-up sets: on the first heavy lift, do 1 set at 50% of working weight (8 reps) then 1 set at 75% (4 reps). These do not count as working sets."
    }
};

// ===== RÈGLES TRANSVERSALES =====
const REGLES = {
    fr: [
        { titre: "Tu n'es pas obligé de tout faire", texte: "Les exercices marqués OPTIONNEL sautent en premier si tu manques de temps. Fais les ESSENTIELS dans l'ordre (ils sont classés du plus important au moins important) et arrête-toi quand tu dois partir : une séance de 4 exercices bien exécutés vaut mieux que 7 expédiés. Chaque jour compte 4 à 5 essentiels, soit 45-50 min hors échauffement." },
        { titre: "Réserve 1-2 reps", texte: "Sur la quasi-totalité des séries, arrête-toi 1 à 2 répétitions avant l'échec. Ne prends à l'échec que la DERNIÈRE série d'un exercice marqué ISOLATION (badge orange). Sur les POLYARTICULAIRES (badge vert : développés, squat, rowing, tractions, RDL...), ne va JAMAIS à l'échec — le risque technique et la fatigue ne le justifient pas. Tes 3x(1 série + 2 dégressives à l'échec) sur élévations frontales, triceps poulie et leg extension coûtaient énormément en fatigue pour peu de stimulus en plus." },
        { titre: "Choisir sa charge", texte: "Sur un exercice nouveau, tu ne peux pas la deviner : tu la calibres en 2-3 séances. Méthode : après l'échauffement, fais une première série au poids que tu estimes. Si tu dépasses facilement le haut de la fourchette (par ex. 12 reps là où on demande 6-8), monte de 5 kg sur la série suivante. Si tu n'atteins pas le bas de la fourchette, descends de 5 kg. La bonne charge est celle où tu finis la dernière série au HAUT de la fourchette avec encore 1-2 reps en réserve. Ensuite la progression est mécanique : quand tu tiens le haut de la fourchette sur TOUTES les séries, ajoute +2,5 kg (haut du corps) ou +5 kg (jambes) à la séance suivante. Note tout dans le Journal, sinon tu ne sauras pas où tu en étais." },
        { titre: "Surcharge progressive", texte: "C'est LE levier. Note tes charges à chaque séance (onglet Journal ci-dessous). Objectif : +2,5 kg ou +1 rep sur au moins un exercice par séance. Quand tu atteins le haut de la fourchette de reps sur toutes les séries, monte le poids." },
        { titre: "Deload toutes les 7-8 semaines", texte: "Pendant une semaine : mêmes exercices, MÊMES CHARGES, mais environ 40 % de séries en moins (4 séries → 2, 3 séries → 2), et tu t'arrêtes plus loin de l'échec (3-4 reps en réserve au lieu de 1-2). Tu ne baisses PAS les poids : garder la charge maintient le stimulus nerveux, c'est le volume et la fatigue qu'on retire. Concrètement une séance de deload dure moitié moins et tu sors de la salle en te disant que tu n'as rien fait — c'est normal, c'est là que l'adaptation se consolide." },
        { titre: "Pas d'obliques lourds", texte: "Évite les flexions latérales chargées et les rotations lourdes. Épaissir les obliques élargit la taille — exactement l'inverse du V-taper que tu cherches. Le travail anti-rotation (Pallof press) renforce le gainage sans élargir." },
        { titre: "Les abdos sont un muscle", texte: "Ils se construisent, ils ne se \"révèlent\" pas. 2 séances/semaine, chargés et progressifs, comme n'importe quel autre groupe. Tu as un an pour les développer pendant que le gras descend." },
        { titre: "Largeur = dos + deltoïdes latéraux", texte: "L'illusion de taille fine vient du haut : dorsaux larges et deltoïdes latéraux développés. C'est pour ça que les élévations latérales apparaissent 2x/semaine (avec 1 dégressive finale le jeudi) et les tractions/tirages 2x." },
        { titre: "Créatine : 5 g TOUS les jours", texte: "Y compris les jours de repos. Le principe est la saturation des stocks musculaires, pas le timing autour de la séance. Prendre 5 g uniquement les jours d'entraînement laisse les stocks incomplets." },
        { titre: "Boisson d'entraînement", texte: "Tu bois déjà 0,5 L d'eau avec un demi citron vert et la créatine — garde exactement ça, et ajoute simplement 30-40 g de glucides rapides (dextrose ou maltodextrine) dedans. C'est quasi sans goût, ça se dissout bien et le citron masque le peu qu'on sent. Charge gastrique nulle, gain de performance net sur une prise de masse. La whey dans l'eau, si c'est infect, LAISSE TOMBER : le timing des protéines autour de la séance compte très peu face au total de la journée. Prends-les à 14h15. Si tu veux vraiment du liquide protéiné, cherche une whey isolate \"clear\" aromatisée fruit, qui se boit comme un jus." }
    ],
    en: [
        { titre: "You do not have to do everything", texte: "Exercises marked OPTIONAL are the first to drop if you are short on time. Do the ESSENTIAL ones in order (they are listed most to least important) and stop when you have to leave: a 4-exercise session done properly beats 7 rushed. Each day has 4 to 5 essentials, about 45-50 min excluding the warm-up." },
        { titre: "Leave 1-2 reps in reserve", texte: "On almost every set, stop 1 to 2 reps short of failure. Take only the LAST set of an exercise marked ISOLATION (orange badge) to failure. On COMPOUNDS (green badge: presses, squat, rows, pull-ups, RDL...), NEVER go to failure - the technical risk and fatigue are not worth it. Your 3x(1 set + 2 drop sets to failure) on front raises, cable triceps and leg extension cost a huge amount of fatigue for very little extra stimulus." },
        { titre: "Choosing your load", texte: "On a new exercise you cannot guess it: you calibrate over 2-3 sessions. Method: after the warm-up, do a first set at your estimated weight. If you easily beat the top of the range (say 12 reps where 6-8 is asked), add 5 kg on the next set. If you cannot reach the bottom of the range, drop 5 kg. The right load is the one where you finish the last set at the TOP of the range with 1-2 reps still in reserve. After that progression is mechanical: when you hold the top of the range on ALL sets, add +2.5 kg (upper body) or +5 kg (legs) next session. Log everything, otherwise you will not know where you were." },
        { titre: "Progressive overload", texte: "This is THE lever. Log your loads every session (Log tab below). Target: +2.5 kg or +1 rep on at least one exercise per session. When you hit the top of the rep range on all sets, add weight." },
        { titre: "Deload every 7-8 weeks", texte: "For one week: same exercises, SAME LOADS, but about 40% fewer sets (4 sets to 2, 3 sets to 2), and stop further from failure (3-4 reps in reserve instead of 1-2). Do NOT drop the weights: keeping the load maintains the neural stimulus; what you remove is volume and fatigue. A deload session takes half the time and you leave feeling you did nothing - that is the point." },
        { titre: "No heavy oblique work", texte: "Avoid loaded side bends and heavy rotations. Thickening the obliques widens the waist - the opposite of the V-taper you want. Anti-rotation work (Pallof press) builds bracing without widening." },
        { titre: "Abs are a muscle", texte: "They get built, not \"revealed\". 2 sessions/week, loaded and progressive, like any other group. You have a year to develop them while the fat comes off." },
        { titre: "Width = back + side delts", texte: "The narrow-waist illusion comes from above: wide lats and developed side delts. That is why lateral raises appear 2x/week (with a final drop set on Thursday) and pull-ups/rows 2x." },
        { titre: "Creatine: 5 g EVERY day", texte: "Rest days included. The mechanism is saturation of muscle stores, not timing around the session. Taking 5 g only on training days leaves stores incomplete." },
        { titre: "Training drink", texte: "You already drink 0.5 L of water with half a lime and your creatine - keep exactly that, and just add 30-40 g of fast carbs (dextrose or maltodextrin) to it. Nearly tasteless, dissolves well, and the lime covers what little you notice. No gastric load, clear performance gain on a bulk. If whey in water is disgusting, DROP IT: protein timing around the session matters very little against the daily total. Take it at 14:15 instead. If you do want liquid protein, look for a \"clear\" whey isolate in a fruit flavour, which drinks like a juice." }
    ]
};

// ===== SCHÉMAS SVG =====
//
// Un petit moteur de bonhomme-bâton : chaque pose est une liste de
// coordonnées articulaires, et on relie les segments. Ça évite d'écrire
// du SVG à la main pour chaque exercice et garde un rendu homogène.
//
// Repère : viewBox 0 0 200 168, sol à y=155. La vue (profil ou face) est
// choisie exercice par exercice, selon celle qui rend le mouvement lisible :
// profil pour les charnières de hanche, face pour les élévations latérales.
// currentColor est utilisé partout → le schéma suit le thème clair/sombre.
//
// Certains exercices n'ont VOLONTAIREMENT pas de schéma (squat, développés,
// tractions...) : un bonhomme-bâton en trait unique y est ambigu, voire
// trompeur. Pour ceux-là, la consigne texte + le lien vidéo font mieux.

function bonhomme(pose, options) {
    const o = options || {};
    const p = pose;
    const seg = function(a, b, largeur) {
        if (!a || !b) return "";
        return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="currentColor" stroke-width="${largeur || 3}" stroke-linecap="round"/>`;
    };

    let svg = "";
    // Tronc : si la pose fournit un point `mid` (milieu du rachis), on dessine
    // le tronc en DEUX segments. Sans ça, un tronc en une seule ligne droite
    // est incapable de représenter une flexion de colonne — or c'est tout le
    // sujet du crunch et de la roue abdominale.
    if (p.mid) {
        svg += seg(p.neck, p.mid, 3.5);
        svg += seg(p.mid, p.hip, 3.5);
    } else {
        svg += seg(p.neck, p.hip, 3.5);
    }
    svg += seg(p.hip, p.knee);
    svg += seg(p.knee, p.ankle);
    svg += seg(p.neck, p.elbow);
    svg += seg(p.elbow, p.hand);
    // Pied
    if (p.ankle) {
        const dir = o.piedVersGauche ? -1 : 1;
        svg += seg(p.ankle, [p.ankle[0] + 11 * dir, p.ankle[1]], 3);
        svg += seg(p.ankle, [p.ankle[0] - 5 * dir, p.ankle[1]], 3);
    }
    // Tête
    if (p.head) {
        svg += `<circle cx="${p.head[0]}" cy="${p.head[1]}" r="8" fill="none" stroke="currentColor" stroke-width="3"/>`;
    }
    return svg;
}

// Barre vue de profil (deux disques + axe)
function barre(x, y) {
    return `<line x1="${x - 16}" y1="${y}" x2="${x + 16}" y2="${y}" stroke="currentColor" stroke-width="2.5"/>
            <circle cx="${x}" cy="${y}" r="9" fill="none" stroke="currentColor" stroke-width="3"/>`;
}

// Haltère
function haltere(x, y) {
    return `<rect x="${x - 3}" y="${y - 9}" width="6" height="18" rx="2" fill="currentColor" opacity="0.85"/>`;
}

// Flèche de trajectoire
function fleche(x1, y1, x2, y2) {
    return `<defs><marker id="fl-${x1}-${y1}" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
              <path d="M0,0 L7,3.5 L0,7 z" fill="var(--accent)"/></marker></defs>
            <path d="M${x1},${y1} Q${(x1 + x2) / 2},${Math.min(y1, y2) - 16} ${x2},${y2}"
              fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-dasharray="5 4"
              marker-end="url(#fl-${x1}-${y1})"/>`;
}

function sol() {
    return `<line x1="8" y1="155" x2="192" y2="155" stroke="currentColor" stroke-width="1.5" opacity="0.3"/>`;
}

// Compose un schéma à deux positions (départ estompé → arrivée nette).
//
// Les légendes sont rendues en HTML SOUS le SVG, pas dans le SVG :
// dans un viewBox de 200 de large, un <text> de 11px était tronqué au
// tiers de la phrase. Le HTML gère le retour à la ligne, le SVG non.
function schema(poseDebut, poseFin, extras) {
    const e = extras || {};
    // Les légendes et l'aria-label sont des objets { fr, en } : on résout
    // la langue active au moment du rendu (le schéma est régénéré à chaque
    // changement de langue, donc pas besoin de le recalculer autrement).
    const txt = function(v) {
        if (v == null) return "";
        if (typeof v === "string") return v;
        return (typeof langueActive !== "undefined" && langueActive === "en") ? (v.en || v.fr) : v.fr;
    };
    const svg = `<svg viewBox="0 0 200 168" class="exo-schema" role="img" aria-label="${txt(e.aria)}">
        ${sol()}
        <g opacity="0.3">${bonhomme(poseDebut, e)}${e.materielDebut || ""}</g>
        <g>${bonhomme(poseFin, e)}${e.materielFin || ""}</g>
    </svg>`;

    return svg + `<div class="exo-schema-legendes">
        <p class="sl-debut"><span>1</span>${txt(e.legendeDebut)}</p>
        <p class="sl-fin"><span>2</span>${txt(e.legendeFin)}</p>
    </div>`;
}

// --- Les schémas, exercice par exercice ---
const SCHEMAS = {

    // Soulevé de terre roumain : charnière de hanche, dos neutre, barre au contact des jambes
    rdl: function() {
        const debout = { head: [100, 40], neck: [100, 52], hip: [100, 92], knee: [100, 122], ankle: [100, 152], elbow: [102, 76], hand: [103, 100] };
        const penche  = { head: [72, 66], neck: [80, 74], hip: [120, 96], knee: [104, 124], ankle: [100, 152], elbow: [92, 100], hand: [96, 124] };
        return schema(debout, penche, {
            materielDebut: barre(103, 100),
            materielFin: barre(96, 124),
            legendeDebut: { fr: "Départ : debout, barre aux cuisses", en: "Start: standing, bar at mid-thigh" },
            legendeFin: { fr: "Fin : hanches EN ARRIÈRE, barre le long des tibias", en: "End: hips PUSHED BACK, bar sliding down the shins" },
            aria: { fr: "Soulevé de terre roumain : charnière de hanche", en: "Romanian deadlift: hip hinge" }
        });
    },

    hipthrust: function() {
        // Vue de profil, épaules calées sur le banc (à gauche), pieds à droite.
        // Le banc est dessiné pour que la position ait un sens.
        const banc = `<line x1="26" y1="112" x2="74" y2="112" stroke="currentColor" stroke-width="3" opacity="0.5"/>
                      <line x1="34" y1="112" x2="34" y2="152" stroke="currentColor" stroke-width="2.5" opacity="0.5"/>
                      <line x1="66" y1="112" x2="66" y2="152" stroke="currentColor" stroke-width="2.5" opacity="0.5"/>`;
        const bas  = { head: [44, 100], neck: [58, 106], hip: [104, 138], knee: [136, 116], ankle: [136, 152], elbow: [76, 122], hand: [100, 134] };
        const haut = { head: [44, 100], neck: [58, 106], hip: [108, 108], knee: [138, 110], ankle: [138, 152], elbow: [80, 104], hand: [104, 104] };
        return schema(bas, haut, {
            materielDebut: banc + barre(100, 134),
            materielFin: barre(104, 104),
            legendeDebut: { fr: "Épaules sur le banc, bassin bas, barre sur les hanches", en: "Shoulders on the bench, hips low, bar across the hips" },
            legendeFin: { fr: "Hanches en extension complète — la poussée vient des fessiers, pas du bas du dos", en: "Full hip extension - the drive comes from the glutes, not the lower back" },
            aria: { fr: "Hip thrust : extension de hanche", en: "Hip thrust: hip extension" }
        });
    },

    crunchPoulie: function() {
        // `mid` = milieu du rachis → c'est ce qui permet de voir l'ENROULEMENT.
        // Position 1 : tronc droit. Position 2 : tronc plié en deux, hanches fixes.
        const haut = { head: [100, 44], neck: [100, 56], mid: [100, 82], hip: [100, 108], knee: [104, 134], ankle: [110, 152], elbow: [90, 50], hand: [88, 34] };
        const bas  = { head: [118, 74], neck: [112, 66], mid: [104, 84], hip: [100, 108], knee: [104, 134], ankle: [110, 152], elbow: [100, 54], hand: [90, 40] };
        return schema(haut, bas, {
            materielDebut: `<line x1="88" y1="34" x2="88" y2="10" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 3"/>`,
            materielFin: `<line x1="90" y1="40" x2="88" y2="10" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 3"/>`,
            legendeDebut: { fr: "À genoux face à la poulie, corde derrière la nuque, tronc droit", en: "Kneeling facing the pulley, rope behind the neck, torso upright" },
            legendeFin: { fr: "On ENROULE le dos vers les cuisses — les hanches ne bougent pas d'un centimètre", en: "CURL the spine toward the thighs - the hips do not move an inch" },
            aria: { fr: "Crunch à la poulie haute : flexion du rachis", en: "Cable crunch: spinal flexion" }
        });
    },

    releveJambes: function() {
        // Position 2 : les jambes remontent ET le bassin s'enroule vers l'avant
        // (la hanche avance de x=88 à x=96) — c'est la différence entre un vrai
        // relevé et un simple balancement de jambes.
        const bas  = { head: [88, 44], neck: [88, 58], mid: [88, 78], hip: [88, 100], knee: [88, 126], ankle: [88, 148], elbow: [88, 38], hand: [88, 20] };
        const haut = { head: [88, 44], neck: [88, 58], mid: [90, 78], hip: [96, 98], knee: [124, 84], ankle: [150, 88], elbow: [88, 38], hand: [88, 20] };
        return schema(bas, haut, {
            materielDebut: `<line x1="58" y1="16" x2="130" y2="16" stroke="currentColor" stroke-width="3.5"/>`,
            materielFin: "",
            legendeDebut: { fr: "Suspendu, corps parfaitement immobile, sans balancement", en: "Hanging, body perfectly still, no swinging" },
            legendeFin: { fr: "Jambes à l'horizontale ET bassin qui s'enroule vers le haut", en: "Legs to horizontal AND pelvis curling upward" },
            aria: { fr: "Relevés de jambes suspendu", en: "Hanging leg raise" }
        });
    },

    roueAbdo: function() {
        // Position 1 : à genoux, dos légèrement ARRONDI (mid au-dessus de la ligne
        // neck-hip). Position 2 : corps étendu, dos qui reste PLAT — c'est le
        // point technique, et il n'est visible que grâce au point `mid`.
        const plie   = { head: [96, 84], neck: [104, 92], mid: [116, 100], hip: [130, 112], knee: [142, 136], ankle: [148, 150], elbow: [98, 110], hand: [96, 130] };
        const etendu = { head: [58, 112], neck: [70, 116], mid: [100, 124], hip: [130, 130], knee: [142, 140], ankle: [148, 150], elbow: [54, 124], hand: [40, 134] };
        return schema(plie, etendu, {
            materielDebut: `<circle cx="96" cy="140" r="10" fill="none" stroke="currentColor" stroke-width="3"/>`,
            materielFin: `<circle cx="38" cy="141" r="10" fill="none" stroke="currentColor" stroke-width="3"/>`,
            legendeDebut: { fr: "À genoux, roue sous les épaules, bassin en rétroversion", en: "Kneeling, wheel under the shoulders, pelvis tucked" },
            legendeFin: { fr: "On déroule loin en gardant le dos PLAT — s'il creuse, tu es allé trop loin", en: "Roll out far keeping the back FLAT - if it arches, you went too far" },
            aria: { fr: "Roue abdominale : anti-extension", en: "Ab wheel rollout: anti-extension" }
        });
    },

    elevationLat: function() {
        // Vue de FACE : c'est la seule vue où l'élévation latérale est lisible
        // (de profil, le bras qui s'écarte part vers le spectateur).
        const bas  = { head: [100, 38], neck: [100, 52], hip: [100, 100], knee: [100, 126], ankle: [100, 150], elbow: [112, 76], hand: [116, 100] };
        const haut = { head: [100, 38], neck: [100, 52], hip: [100, 100], knee: [100, 126], ankle: [100, 150], elbow: [132, 52], hand: [162, 52] };
        return schema(bas, haut, {
            materielDebut: haltere(116, 102),
            materielFin: haltere(164, 52),
            // repère visuel de la ligne d'épaule : c'est la hauteur à ne pas dépasser
            materielFin2: "",
            legendeDebut: { fr: "Haltères le long du corps, léger fléchissement du coude", en: "Dumbbells at your sides, slight elbow bend" },
            legendeFin: { fr: "On monte jusqu'à la LIGNE D'ÉPAULE, pas plus haut — et sans hausser les épaules", en: "Raise to SHOULDER LINE, no higher - and without shrugging" },
            aria: { fr: "Élévation latérale, vue de face", en: "Lateral raise, front view" }
        });
    },

    facePull: function() {
        // Vue de face. Position 1 : bras tendus vers la poulie (à droite).
        // Position 2 : coudes remontés au-dessus de la ligne d'épaule, mains
        // écartées vers les oreilles — c'est ça le point technique.
        const loin = { head: [90, 42], neck: [90, 56], hip: [90, 102], knee: [90, 128], ankle: [90, 150], elbow: [120, 58], hand: [150, 56] };
        const pres = { head: [90, 42], neck: [90, 56], hip: [90, 102], knee: [90, 128], ankle: [90, 150], elbow: [126, 40], hand: [104, 34] };
        return schema(loin, pres, {
            materielDebut: `<line x1="150" y1="56" x2="192" y2="50" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 3"/>`,
            materielFin: `<line x1="104" y1="34" x2="192" y2="50" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 3"/>`,
            legendeDebut: { fr: "Bras tendus, corde réglée à hauteur du visage", en: "Arms extended, rope set at face height" },
            legendeFin: { fr: "Coudes HAUTS et ouverts, mains qui finissent vers les oreilles", en: "Elbows HIGH and open, hands finishing near the ears" },
            aria: { fr: "Face pull, vue de face", en: "Face pull, front view" }
        });
    }
};

// ===== LE PROGRAMME =====
//
// Champs d'un exercice :
//   id        : identifiant STABLE du mouvement (clé de l'historique du
//               journal). Deux jours qui font le même mouvement partagent
//               le même id → même historique / même PB. Ne JAMAIS renommer
//               un id existant : l'historique des charges y est rattaché.
//   altIds    : ids des alternatives sélectionnables dans le journal
//               (noms dans EXERCICES_CATALOGUE, plus bas)
//   nom       : { fr, en }
//   series    : texte libre ("4 × 6-8")
//   cible     : muscle principal
//   cle       : point technique essentiel
//   alts      : alternatives si la machine est prise / salle bondée
//   schema    : clé dans SCHEMAS (facultatif)
//   yt        : requête de recherche YouTube
const PROGRAMME = [
    {
        jour: 1,
        code: "push",
        nom: { fr: "Push · pectoraux dominants", en: "Push · chest-dominant" },
        resume: { fr: "Pectoraux, deltoïdes antérieurs/latéraux, triceps", en: "Chest, front/side delts, triceps" },
        exercices: [
            {
                id: "developpe-couche-barre", altIds: ["machine-convergente", "developpe-couche-halteres"],
                nom: { fr: "Développé couché barre", en: "Barbell bench press" },
                series: "4 × 6-8", type: "poly", rang: "essentiel", cible: { fr: "Pectoraux", en: "Chest" },
                cle: { fr: "Omoplates serrées et basses, pieds ancrés. Descends jusqu'au bas des pectoraux, pas au cou.", en: "Shoulder blades pinched and down, feet planted. Lower to the lower chest, not the neck." },
                alts: { fr: ["Machine convergente (couché)", "Développé couché haltères (meilleure amplitude)"], en: ["Converging chest press machine (flat)", "Dumbbell bench press (better range)"] },
                yt: "developpe couche barre technique execution"
            },
            {
                id: "developpe-incline-halteres", altIds: ["developpe-incline-barre", "machine-inclinee"],
                nom: { fr: "Développé incliné haltères 30°", en: "30° incline dumbbell press" },
                series: "4 × 8-10", type: "poly", rang: "essentiel", cible: { fr: "Pectoraux (faisceau haut)", en: "Upper chest" },
                cle: { fr: "30° maximum : au-delà, ce sont les épaules qui travaillent. Coudes à ~45° du buste.", en: "30° max: beyond that the shoulders take over. Elbows ~45° from the torso." },
                alts: { fr: ["Développé incliné barre", "Machine convergente inclinée"], en: ["Incline barbell press", "Incline converging machine press"] },
                yt: "incline dumbbell press 30 degrees form"
            },
            {
                id: "developpe-militaire", altIds: ["machine-epaules", "developpe-arnold"],
                nom: { fr: "Développé militaire haltères", en: "Dumbbell overhead press" },
                series: "3 × 8-10", type: "poly", rang: "essentiel", cible: { fr: "Deltoïdes antérieurs", en: "Front delts" },
                cle: { fr: "Gainage serré, pas de cambrure lombaire. Haltères qui descendent au niveau des oreilles, avant-bras verticaux.", en: "Brace hard, no lumbar arch. Lower the dumbbells to ear level, forearms vertical." },
                alts: { fr: ["Machine à épaules", "Développé Arnold léger"], en: ["Shoulder press machine", "Light Arnold press"] },
                yt: "dumbbell shoulder press form"
            },
            {
                id: "elevations-laterales-poulie", altIds: ["machine-elevations-laterales", "elevations-laterales"],
                nom: { fr: "Élévations latérales poulie", en: "Cable lateral raise" },
                series: "3 × 12-15", type: "iso", rang: "essentiel", cible: { fr: "Deltoïdes latéraux", en: "Side delts" },
                cle: { fr: "Poulie basse, câble qui passe devant ou derrière le corps : tension constante sur tout le mouvement. Monte jusqu'à l'horizontale, pas plus, sans hausser les épaules.", en: "Low pulley, cable in front of or behind the body: constant tension through the whole range. Raise to horizontal, no higher, without shrugging." },
                alts: { fr: ["Machine à élévations latérales", "Élévations latérales haltères"], en: ["Lateral raise machine", "Dumbbell lateral raise"] },
                schema: "elevationLat",
                yt: "cable lateral raise technique"
            },
            {
                id: "ecarte-poulie", altIds: ["pec-deck", "ecarte-poulie-unilateral", "ecarte-halteres-incline"],
                nom: { fr: "Écarté poulie vis-à-vis", en: "Cable chest fly" },
                series: "3 × 12-15", type: "iso", rang: "optionnel", cible: { fr: "Pectoraux (étirement)", en: "Chest (stretch)" },
                cle: { fr: "Léger fléchissement des coudes maintenu constant. Cherche l'étirement en position basse. Si tu n'as pas les 2 poulies : chest fly machine, sinon écarté 1 bras à la poulie (un côté après l'autre, même charge) ou écarté haltères.", en: "Keep a slight constant elbow bend. Chase the stretch in the lengthened position. If both pulleys are not free: chest fly machine, otherwise one-arm cable fly (one side then the other, same load) or dumbbell fly." },
                alts: { fr: ["Chest fly (machine)", "Écarté poulie 1 bras", "Écarté haltères incliné"], en: ["Chest fly machine", "One-arm cable fly", "Incline dumbbell fly"] },
                yt: "cable chest fly technique"
            },
            {
                id: "extension-triceps-poulie", altIds: ["extension-overhead-poulie"],
                nom: { fr: "Extension triceps poulie haute", en: "Cable triceps pushdown" },
                series: "3 × 10-12", type: "iso", rang: "essentiel", cible: { fr: "Triceps", en: "Triceps" },
                cle: { fr: "Barre en V ou corde. Coudes collés au corps et FIXES. Une seule série à l'échec : la dernière.", en: "V-bar or rope. Elbows tucked and FIXED. Only one set to failure: the last one." },
                alts: { fr: ["Extension triceps overhead poulie"], en: ["Overhead cable triceps extension"] },
                yt: "triceps pushdown form elbows"
            }
        ]
    },
    {
        jour: 2,
        code: "pull",
        nom: { fr: "Pull · dos dominant", en: "Pull · back-dominant" },
        resume: { fr: "Dorsaux, trapèzes, deltoïdes postérieurs, biceps", en: "Lats, traps, rear delts, biceps" },
        exercices: [
            {
                id: "tractions", altIds: [],
                nom: { fr: "Tractions pronation (lestées si possible)", en: "Pull-ups (weighted if possible)" },
                series: "4 × 6-10", type: "poly", rang: "essentiel", cible: { fr: "Dorsaux (largeur)", en: "Lats (width)" },
                cle: { fr: "Pense à \"amener les coudes vers les hanches\". C'est l'exercice n°1 pour la largeur du dos, donc pour l'illusion de taille fine.", en: "Think \"drive the elbows to the hips\". This is the number one exercise for back width, hence for the narrow-waist illusion." },
                alts: { fr: [], en: [] },
                yt: "pull up form lats elbows to hips"
            },
            {
                id: "rowing-tbar", altIds: ["rowing-barre"],
                nom: { fr: "Rowing T-bar", en: "T-bar row" },
                series: "4 × 8-10", type: "poly", rang: "essentiel", cible: { fr: "Dos (épaisseur)", en: "Back (thickness)" },
                cle: { fr: "Dos neutre, buste fixe. Tire les coudes vers l'arrière et serre les omoplates en haut. Ne triche pas avec les lombaires.", en: "Neutral spine, torso still. Drive the elbows back and squeeze the shoulder blades at the top. Do not cheat with the lower back." },
                alts: { fr: ["Rowing barre buste penché"], en: ["Barbell bent-over row"] },
                yt: "t bar row form"
            },
            {
                id: "tirage-horizontal-poulie", altIds: ["rowing-machine-assis"],
                nom: { fr: "Tirage horizontal poulie basse", en: "Seated cable row" },
                series: "3 × 10-12", type: "poly", rang: "essentiel", cible: { fr: "Dos (milieu)", en: "Mid-back" },
                cle: { fr: "Ne balance pas le buste. Marque 1 seconde de contraction en fin de course, omoplates serrées.", en: "Do not rock the torso. Hold 1 second at peak contraction, shoulder blades squeezed." },
                alts: { fr: ["Rowing machine assis"], en: ["Seated machine row"] },
                yt: "seated cable row form"
            },
            {
                id: "tirage-vertical-serre-supination", altIds: [],
                nom: { fr: "Tirage vertical serré (supination ou neutre)", en: "Close-grip pulldown (underhand or neutral)" },
                series: "3 × 10-12", type: "poly", rang: "optionnel", cible: { fr: "Dorsaux (bas) + biceps", en: "Lower lats + biceps" },
                cle: { fr: "Amplitude complète, laisse les épaules monter en position haute pour étirer les dorsaux. Note la prise utilisée dans ⚙.", en: "Full range, let the shoulders rise at the top to stretch the lats. Log the grip you used under ⚙." },
                alts: { fr: [], en: [] },
                yt: "close grip underhand lat pulldown"
            },
            {
                id: "shrugs", altIds: ["shrugs-halteres", "shrugs-barre-guidee"],
                nom: { fr: "Shrugs barre EZ", en: "EZ-bar shrugs" },
                series: "3 × 12-15", type: "iso", rang: "optionnel", cible: { fr: "Trapèzes", en: "Traps" },
                cle: { fr: "Monte les épaules vers les oreilles, verticalement. Pas de rotation, pas d'élan. Marque le haut 1 seconde.", en: "Shrug straight up toward the ears. No rolling, no momentum. Hold the top for 1 second." },
                alts: { fr: ["Shrugs haltères", "Shrugs Smith machine"], en: ["Dumbbell shrugs", "Smith-machine shrugs"] },
                yt: "trap shrugs form no rolling"
            },
            {
                id: "curl-ez", altIds: ["curl-halteres-alterne", "curl-poulie-basse"],
                nom: { fr: "Curl barre EZ", en: "EZ-bar curl" },
                series: "3 × 8-10", type: "iso", rang: "essentiel", cible: { fr: "Biceps", en: "Biceps" },
                cle: { fr: "Coudes fixes le long du corps. Ne monte pas les coudes en fin de mouvement, sinon les deltoïdes prennent le relais.", en: "Elbows fixed at your sides. Do not let the elbows drift up at the top, or the delts take over." },
                alts: { fr: ["Curl haltères alterné", "Curl à la poulie basse (tension constante)"], en: ["Alternating dumbbell curl", "Low-cable curl (constant tension)"] },
                yt: "ez bar curl technique"
            },
            {
                id: "curl-incline-halteres", altIds: ["curl-marteau"],
                nom: { fr: "Curl incliné haltères", en: "Incline dumbbell curl" },
                series: "2 × 10-12", type: "iso", rang: "optionnel", cible: { fr: "Biceps (long chef)", en: "Biceps long head" },
                cle: { fr: "En incliné, le bras part en arrière du corps : c'est là que le long chef du biceps est le plus étiré.", en: "On the incline the arm sits behind the body: that is where the biceps long head is most stretched." },
                alts: { fr: ["Curl marteau"], en: ["Hammer curl"] },
                yt: "incline dumbbell curl long head"
            }
        ]
    },
    {
        jour: 3,
        code: "legs-quads",
        nom: { fr: "Jambes · quadriceps + abdos", en: "Legs · quads + abs" },
        resume: { fr: "Quadriceps, fessiers, mollets, abdominaux", en: "Quads, glutes, calves, abs" },
        exercices: [
            {
                id: "hack-squat", altIds: ["goblet-squat", "squat-barre-guidee"],
                nom: { fr: "Hack squat", en: "Hack squat" },
                series: "4 × 6-8", type: "poly", rang: "essentiel", cible: { fr: "Quadriceps", en: "Quads" },
                cle: { fr: "Dos bien plaqué, descends au moins jusqu'aux cuisses parallèles. Genoux qui suivent la ligne des pieds. Pieds bas sur la plateforme = plus de quadriceps.", en: "Back flat against the pad, descend at least to parallel. Knees track over the feet. Feet low on the platform = more quads." },
                alts: { fr: ["Squat 1 haltère (goblet)", "Squat Smith machine"], en: ["One-dumbbell goblet squat", "Smith-machine squat"] },
                yt: "hack squat form depth"
            },
            {
                id: "presse-pieds-hauts", altIds: ["presse-horizontale"],
                nom: { fr: "Presse à cuisses (pieds hauts)", en: "Leg press (high feet)" },
                series: "3 × 10-12", type: "poly", rang: "optionnel", cible: { fr: "Quadriceps + fessiers", en: "Quads + glutes" },
                cle: { fr: "Ne verrouille jamais complètement les genoux en haut. Le bas du dos reste collé au dossier.", en: "Never fully lock the knees at the top. Keep the lower back flat against the pad." },
                alts: { fr: ["Presse horizontale (cran du siège dans ⚙)"], en: ["Horizontal leg press (seat notch under ⚙)"] },
                yt: "leg press form lower back"
            },
            {
                id: "leg-extension", altIds: [],
                nom: { fr: "Leg extension", en: "Leg extension" },
                series: "3 × 12-15", type: "iso", rang: "essentiel", cible: { fr: "Quadriceps (isolation)", en: "Quads (isolation)" },
                cle: { fr: "1 seule dégressive, sur la DERNIÈRE série uniquement. Marque 1 seconde en haut, contraction complète.", en: "Only one drop set, on the LAST set only. Hold 1 second at the top, full contraction." },
                alts: { fr: [], en: [] },
                yt: "leg extension form peak contraction"
            },
            {
                id: "fentes-bulgares", altIds: [],
                nom: { fr: "Fentes bulgares", en: "Bulgarian split squat" },
                series: "3 × 10 / jambe", type: "poly", rang: "optionnel", cible: { fr: "Quadriceps + fessiers", en: "Quads + glutes" },
                cle: { fr: "Buste légèrement penché en avant pour recruter les fessiers. Le genou avant reste stable.", en: "Lean the torso slightly forward to recruit the glutes. Front knee stays stable." },
                alts: { fr: [], en: [] },
                yt: "bulgarian split squat form"
            },
            {
                id: "mollets-assis", altIds: ["mollets-debout-smith"],
                nom: { fr: "Mollets assis (presse horizontale)", en: "Seated calf raise (horizontal leg press)" },
                series: "4 × 12-15", type: "iso", rang: "essentiel", cible: { fr: "Mollets", en: "Calves" },
                cle: { fr: "Amplitude maximale : talon très bas en position basse, pause 1 seconde en haut. Pas de rebond.", en: "Full range: heel very low at the bottom, 1-second pause at the top. No bouncing." },
                alts: { fr: ["Mollets debout à la Smith machine"], en: ["Standing Smith-machine calf raise"] },
                yt: "calf press leg press full range"
            },
            {
                id: "crunch-poulie", altIds: ["releves-jambes-suspendu", "russian-twist", "planche-dynamique"],
                nom: { fr: "Crunch à la poulie haute", en: "Cable crunch" },
                series: "3 × 10-12", type: "iso", rang: "essentiel", cible: { fr: "Abdominaux (grand droit)", en: "Abs (rectus abdominis)" },
                cle: { fr: "Le mouvement est un ENROULEMENT du buste, pas une flexion de hanche. Les hanches ne bougent pas. Charge progressivement : les abdos se construisent comme n'importe quel muscle.", en: "The movement is a spinal CURL, not a hip flexion. Hips stay still. Add load progressively: abs are built like any other muscle." },
                alts: { fr: ["Relevés de jambes suspendu", "Russian twist", "Planche dynamique"], en: ["Hanging leg raise", "Russian twist", "Dynamic plank"] },
                schema: "crunchPoulie",
                yt: "cable crunch form spinal flexion"
            },
            {
                id: "releves-jambes-suspendu", altIds: ["crunch-poulie", "russian-twist", "planche-dynamique"],
                nom: { fr: "Relevés de jambes suspendu", en: "Hanging leg raise" },
                series: "3 × 8-12", type: "iso", rang: "essentiel", cible: { fr: "Abdominaux (bas)", en: "Lower abs" },
                cle: { fr: "Enroule le bassin en fin de mouvement, ne te contente pas de lever les jambes. Si c'est trop dur, plie les genoux.", en: "Curl the pelvis at the top, do not just lift the legs. Bend the knees if it is too hard." },
                alts: { fr: ["Crunch poulie haute", "Russian twist", "Planche dynamique"], en: ["Cable crunch", "Russian twist", "Dynamic plank"] },
                schema: "releveJambes",
                yt: "hanging leg raise pelvic tilt"
            }
        ]
    },
    {
        jour: 4,
        code: "upper",
        nom: { fr: "Upper · volume & points faibles", en: "Upper · volume & weak points" },
        resume: { fr: "2e passage sur le haut du corps, charges modérées, reps plus hautes", en: "Second upper-body pass, moderate loads, higher reps" },
        exercices: [
            {
                id: "developpe-incline-halteres", altIds: ["machine-inclinee"],
                nom: { fr: "Développé incliné haltères", en: "Incline dumbbell press" },
                series: "3 × 10-12", type: "poly", rang: "essentiel", cible: { fr: "Pectoraux (haut)", en: "Upper chest" },
                cle: { fr: "Plus léger que lundi, plus de reps. On cherche le volume, pas la performance.", en: "Lighter than Monday, more reps. We are after volume, not performance." },
                alts: { fr: ["Machine convergente inclinée"], en: ["Incline converging machine press"] },
                yt: "incline dumbbell press form"
            },
            {
                id: "tirage-horizontal-neutre", altIds: ["rowing-machine-assis"],
                nom: { fr: "Tirage horizontal prise neutre", en: "Neutral-grip row" },
                series: "3 × 10-12", type: "poly", rang: "essentiel", cible: { fr: "Dos (milieu)", en: "Mid-back" },
                cle: { fr: "Prise neutre = plus confortable pour les coudes. Contrôle la phase négative sur 2 secondes.", en: "Neutral grip is easier on the elbows. Control the negative for 2 seconds." },
                alts: { fr: ["Rowing machine assis"], en: ["Seated machine row"] },
                yt: "neutral grip cable row"
            },
            {
                id: "elevations-laterales-poulie", altIds: ["machine-elevations-laterales"],
                nom: { fr: "Élévations latérales poulie (1 dégressive finale)", en: "Cable lateral raise (1 final drop set)" },
                series: "4 × 12-15", type: "iso", rang: "essentiel", cible: { fr: "Deltoïdes latéraux", en: "Side delts" },
                cle: { fr: "Les deltoïdes latéraux supportent bien une fréquence élevée. C'est eux qui donnent la largeur d'épaules.", en: "Side delts tolerate high frequency well. They are what give shoulder width." },
                alts: { fr: ["Machine à élévations latérales"], en: ["Lateral raise machine"] },
                schema: "elevationLat",
                yt: "lateral raise cable constant tension"
            },
            {
                id: "face-pull", altIds: [],
                nom: { fr: "Face pull (assis au sol)", en: "Face pull (seated on the floor)" },
                series: "3 × 15-20", type: "iso", rang: "essentiel", cible: { fr: "Deltoïdes postérieurs + rotateurs", en: "Rear delts + rotators" },
                cle: { fr: "Coudes HAUTS, mains qui finissent vers les oreilles. C'est ton assurance santé d'épaules avec tout ce volume de développés.", en: "Elbows HIGH, hands finishing near the ears. This is your shoulder-health insurance given all this pressing volume." },
                alts: { fr: [], en: [] },
                schema: "facePull",
                yt: "seated face pull form"
            },
            {
                id: "curl-incline-halteres", altIds: ["curl-ez", "curl-poulie-basse"],
                nom: { fr: "Curl incliné haltères", en: "Incline dumbbell curl" },
                series: "3 × 10-12", type: "iso", rang: "optionnel", cible: { fr: "Biceps", en: "Biceps" },
                cle: { fr: "Descends complètement, bras tendu. L'étirement complet est ce qui fait grossir le biceps.", en: "Lower all the way, arm extended. The full stretch is what grows the biceps." },
                alts: { fr: ["Curl barre EZ", "Curl poulie basse"], en: ["EZ-bar curl", "Low-cable curl"] },
                yt: "incline dumbbell curl full stretch"
            },
            {
                id: "extension-overhead-poulie", altIds: [],
                nom: { fr: "Extension triceps overhead poulie", en: "Overhead cable triceps extension" },
                series: "3 × 12-15", type: "iso", rang: "optionnel", cible: { fr: "Triceps (long chef)", en: "Triceps long head" },
                cle: { fr: "Bras au-dessus de la tête = long chef du triceps étiré. C'est la position qui manque dans le pushdown classique.", en: "Arms overhead = triceps long head stretched. This is the position missing from a standard pushdown." },
                alts: { fr: [], en: [] },
                yt: "overhead cable triceps extension long head"
            }
        ]
    },
    {
        jour: 5,
        code: "legs-post",
        nom: { fr: "Jambes · ischios / fessiers + abdos", en: "Legs · hamstrings / glutes + abs" },
        resume: { fr: "Chaîne postérieure, mollets, abdominaux", en: "Posterior chain, calves, abs" },
        exercices: [
            {
                id: "rdl", altIds: [],
                nom: { fr: "Soulevé de terre roumain", en: "Romanian deadlift" },
                series: "4 × 8-10", type: "poly", rang: "essentiel", cible: { fr: "Ischio-jambiers + fessiers", en: "Hamstrings + glutes" },
                cle: { fr: "C'est une CHARNIÈRE DE HANCHE, pas un squat : les hanches partent en arrière, les genoux restent presque fixes. La barre reste au contact des jambes. Dos neutre du début à la fin.", en: "This is a HIP HINGE, not a squat: hips travel backward, knees stay nearly fixed. The bar stays in contact with the legs. Neutral spine throughout." },
                alts: { fr: [], en: [] },
                schema: "rdl",
                yt: "romanian deadlift hip hinge technique"
            },
            {
                id: "hip-thrust-machine", altIds: [],
                nom: { fr: "Hip thrust machine", en: "Hip thrust machine" },
                series: "3 × 10-12", type: "poly", rang: "essentiel", cible: { fr: "Fessiers", en: "Glutes" },
                cle: { fr: "Menton rentré, côtes basses. La force vient des fessiers, pas de la cambrure lombaire. Pause 1 seconde en haut.", en: "Chin tucked, ribs down. The drive comes from the glutes, not from arching the lower back. 1-second pause at the top." },
                alts: { fr: [], en: [] },
                schema: "hipthrust",
                yt: "hip thrust machine form"
            },
            {
                id: "leg-curl", altIds: [],
                nom: { fr: "Leg curl (allongé ou assis)", en: "Leg curl (lying or seated)" },
                series: "3 × 12-15", type: "iso", rang: "essentiel", cible: { fr: "Ischio-jambiers", en: "Hamstrings" },
                cle: { fr: "Contrôle la descente sur 3 secondes : les ischios répondent très bien à l'excentrique lent.", en: "Control the lowering over 3 seconds: hamstrings respond very well to slow eccentrics." },
                alts: { fr: [], en: [] },
                yt: "leg curl slow eccentric hamstrings"
            },
            {
                id: "presse-horizontale", altIds: ["presse-pieds-hauts"],
                nom: { fr: "Presse horizontale", en: "Horizontal leg press" },
                series: "3 × 12-15", type: "poly", rang: "optionnel", cible: { fr: "Quadriceps + fessiers", en: "Quads + glutes" },
                cle: { fr: "Note le cran du siège dans ⚙ : c'est lui qui fixe l'amplitude, garde le même d'une séance à l'autre pour comparer les charges. Ne verrouille pas les genoux en haut.", en: "Log the seat notch under ⚙: it sets the range of motion, keep it the same from one session to the next so loads stay comparable. Do not lock the knees at the top." },
                alts: { fr: ["Presse à cuisses pieds hauts"], en: ["Leg press, high foot placement"] },
                yt: "horizontal leg press form"
            },
            {
                id: "mollets-assis", altIds: [],
                nom: { fr: "Mollets assis", en: "Seated calf raise" },
                series: "4 × 15-20", type: "iso", rang: "essentiel", cible: { fr: "Mollets", en: "Calves" },
                cle: { fr: "Reps plus hautes que mercredi. Amplitude complète, pause en haut, pas de rebond.", en: "Higher reps than Wednesday. Full range, pause at the top, no bouncing." },
                alts: { fr: [], en: [] },
                yt: "seated calf raise soleus"
            },
            {
                id: "crunch-poulie", altIds: ["releves-jambes-suspendu", "russian-twist", "planche-dynamique"],
                nom: { fr: "Crunch à la poulie haute", en: "Cable crunch" },
                series: "3 × 10-12", type: "iso", rang: "essentiel", cible: { fr: "Abdominaux (grand droit)", en: "Abs (rectus abdominis)" },
                cle: { fr: "ENROULEMENT du buste, les hanches ne bougent pas. Même exercice que mercredi : la dernière perf affichée peut venir du J3.", en: "Spinal CURL, hips stay still. Same exercise as Wednesday: the last performance shown may come from day 3." },
                alts: { fr: ["Relevés de jambes suspendu", "Russian twist", "Planche dynamique"], en: ["Hanging leg raise", "Russian twist", "Dynamic plank"] },
                schema: "crunchPoulie",
                yt: "cable crunch form spinal flexion"
            },
            {
                id: "russian-twist", altIds: ["crunch-poulie", "releves-jambes-suspendu", "planche-dynamique"],
                nom: { fr: "Russian twist", en: "Russian twist" },
                series: "3 × 12 / côté", type: "iso", rang: "optionnel", cible: { fr: "Obliques, gainage", en: "Obliques, core" },
                cle: { fr: "Rotation contrôlée depuis le buste, pas juste les bras. Reste LÉGER (poids du corps ou petit disque) : charger lourd les obliques élargit la taille, l'inverse du V-taper recherché.", en: "Controlled rotation from the torso, not just the arms. Keep it LIGHT (bodyweight or a small plate): loading the obliques heavily widens the waist, the opposite of the V-taper you want." },
                alts: { fr: ["Crunch poulie haute", "Relevés de jambes suspendu", "Planche dynamique"], en: ["Cable crunch", "Hanging leg raise", "Dynamic plank"] },
                yt: "russian twist proper form"
            }
        ]
    }
];

// ===== CORRESPONDANCE DE L'ANCIEN FORMAT DU JOURNAL =====
// Les séances enregistrées avant nov. 2026 stockaient `exos: [...]` indexé
// par la POSITION de l'exo dans le programme de l'époque. Cette table fige
// cette correspondance : ne pas la modifier quand PROGRAMME change.
const ANCIEN_PROGRAMME_IDS = {
    "push": ["developpe-couche-barre", "developpe-incline-halteres", "developpe-militaire", "elevations-laterales", "ecarte-poulie", "extension-triceps-poulie"],
    "pull": ["tractions", "rowing-barre", "tirage-horizontal-poulie", "tirage-vertical-serre-supination", "shrugs", "curl-ez", "curl-incline-ou-marteau"],
    "legs-quads": ["squat-barre", "presse-cuisses", "leg-extension", "fentes-bulgares", "mollets-debout", "crunch-poulie", "releves-jambes-suspendu"],
    "upper": ["developpe-incline-halteres", "tirage-horizontal-neutre", "elevations-laterales", "face-pull", "curl-incline-halteres", "extension-overhead-poulie", "elevation-frontale"],
    "legs-post": ["rdl", "hip-thrust", "leg-curl", "presse-pieds-hauts", "mollets-assis", "roue-abdominale", "pallof-press"]
};

// ===== ALIAS D'EXERCICES (historique rattaché à un autre id) =====
// Les séances datées AVANT `avant` (ou dont la date est dans `dates`) qui
// contiennent l'id `de` sont lues comme `vers`. Ex. : jusqu'au 15/11/2026 les « élévations latérales » du journal
// étaient faites à la poulie ; depuis, l'id elevations-laterales = haltères.
const ALIAS_EXOS_JOURNAL = [
    { de: "elevations-laterales", vers: "elevations-laterales-poulie", avant: "2026-11-16" },
    { de: "squat-barre", vers: "hack-squat", avant: "2026-11-16" },              // « Squat barre (ou hack squat) » = hack squat
    { de: "curl-incline-ou-marteau", vers: "curl-incline-halteres", avant: "2026-11-16" }, // = curl incliné
    { de: "hip-thrust", vers: "hip-thrust-machine", avant: "2026-11-16" },       // « Hip thrust barre » = machine
    { de: "mollets-debout", vers: "mollets-assis", avant: "2026-11-16" },        // J3 « Mollets debout » = mollets assis à la presse
    // Ancienne « Presse à cuisses » du J3 : > 113 kg ou « incliné » = pieds hauts, le reste = presse horizontale.
    // Le premier alias qui correspond gagne : les dates explicites passent avant la règle générale.
    { de: "presse-cuisses", vers: "presse-pieds-hauts", dates: ["2026-09-23", "2026-09-30", "2026-10-14"] },
    { de: "presse-cuisses", vers: "presse-horizontale", avant: "2026-11-16" },
    // J5 : la presse n'avait pas d'alternative jusqu'au 21/11, l'horizontale était notée dans « pieds hauts ».
    // Même règle qu'au J3 : « incliné » ou > 113 kg = pieds hauts (18/09, 23/10), le reste = horizontale.
    { de: "presse-pieds-hauts", vers: "presse-horizontale", jourCode: "legs-post",
      dates: ["2026-09-11", "2026-09-25", "2026-10-02", "2026-10-09", "2026-10-16", "2026-11-20"] }
];

// ===== CARDIO PAR PHASE =====
const CARDIO = {
    fr: {
        "prise-de-masse": "Juste l'échauffement (6-8 min de tapis). Pas de cardio supplémentaire : chaque calorie brûlée est une calorie à remanger. Vise 7-8k pas/jour pour la santé, sans plus.",
        "seche": "C'est ton principal outil, PAS la baisse des calories. Progression : mars = 1×30 min zone 2 → avril = 2×30 min → mai-juillet = 3×30 min. Plus 9-10k pas/jour. Zone 2 = tu peux tenir une conversation. À faire après la muscu ou les jours de repos, jamais avant les jambes.",
        "maintien": "2×30 min de zone 2 par semaine pour la santé cardiovasculaire, plus 8-10k pas/jour."
    },
    en: {
        "prise-de-masse": "Warm-up only (6-8 min treadmill). No extra cardio: every calorie burned is a calorie to eat back. Aim for 7-8k steps/day for health, no more.",
        "seche": "This is your main tool, NOT cutting calories. Progression: March = 1x30 min zone 2 -> April = 2x30 min -> May-July = 3x30 min. Plus 9-10k steps/day. Zone 2 = you can hold a conversation. Do it after lifting or on rest days, never before leg day.",
        "maintien": "2x30 min zone 2 per week for cardiovascular health, plus 8-10k steps/day."
    }
};

// ===== TIMING DES REPAS =====
//
// Le point que tu n'avais pas : sur une prise de masse à 2300-2500 kcal,
// tenir 2 repas (déjeuner 13h30 + dîner 20h) devient un OBSTACLE physique.
// C'est une des raisons les plus courantes d'échec d'une prise de masse.
// En sèche, 2 repas était très bien (satiété). En prise de masse, non.
const REPAS = {
    "prise-de-masse": {
        fr: {
            intro: "Tu t'entraînes entre midi et 14 h. Sur une sèche, tes 2 repas (13h30 / 20h) fonctionnaient très bien : peu de repas = plus de satiété par repas. Sur une prise de masse à 2300-2500 kcal, c'est un obstacle physique — et c'est une des causes les plus fréquentes de prise de masse qui stagne. On passe à 4-5 prises, avec 4 doses de protéines de 35-45 g (la synthèse protéique se relance à chaque dose, pas une fois par jour).",
            repas: [
                { h: "11h15", titre: "Pré-training LIQUIDE", kcal: "~250 kcal", detail: "30 g de whey dans de l'eau + 1 banane. Liquide = pas de nausée, contrairement au solide. Si tu ne le supportes vraiment pas, saute-le et double l'intra-training." },
                { h: "12h-14h", titre: "Séance + intra-training", kcal: "~150 kcal", detail: "5 g de créatine + 30-40 g de glucides rapides (maltodextrine ou dextrose) dans le shaker, sirotés pendant la séance. Charge gastrique quasi nulle, gain de performance net en prise de masse." },
                { h: "14h15", titre: "Repas post-training (le plus gros)", kcal: "~750 kcal", detail: "45-50 g de protéines + gros apport de glucides (riz, pâtes, pommes de terre). Peu de lipides ici : ils ralentissent la digestion alors que tu veux reconstituer vite." },
                { h: "17h30", titre: "Collation", kcal: "~350 kcal", detail: "30-35 g de protéines : skyr ou fromage blanc + fruits + une poignée d'amandes. C'est ce repas qui rend les 2500 kcal atteignables." },
                { h: "20h30", titre: "Dîner", kcal: "~700 kcal", detail: "40-45 g de protéines, légumes en volume, féculents, et c'est ici que tu places la majorité de tes lipides (huile d'olive, avocat, poisson gras)." },
                { h: "22h30", titre: "Optionnel", kcal: "~200 kcal", detail: "Si tu es en retard sur les protéines de la journée : skyr ou caséine. À sauter si tu es déjà à ton objectif." }
            ]
        },
        en: {
            intro: "You train between noon and 2 pm. On a cut, your 2 meals (1:30 pm / 8 pm) worked very well: fewer meals means more satiety per meal. On a bulk at 2300-2500 kcal it becomes a physical obstacle - and one of the most common reasons a bulk stalls. We move to 4-5 feedings, with 4 protein doses of 35-45 g (protein synthesis restarts with each dose, not once a day).",
            repas: [
                { h: "11:15", titre: "LIQUID pre-workout", kcal: "~250 kcal", detail: "30 g whey in water + 1 banana. Liquid means no nausea, unlike solid food. If you truly cannot tolerate it, skip it and double the intra-workout drink." },
                { h: "12-2 pm", titre: "Session + intra-workout", kcal: "~150 kcal", detail: "5 g creatine + 30-40 g fast carbs (maltodextrin or dextrose) in the shaker, sipped through the session. Almost no gastric load, clear performance gain on a bulk." },
                { h: "2:15 pm", titre: "Post-workout meal (the biggest)", kcal: "~750 kcal", detail: "45-50 g protein + a large carb serving (rice, pasta, potatoes). Keep fats low here: they slow digestion when you want to refuel fast." },
                { h: "5:30 pm", titre: "Snack", kcal: "~350 kcal", detail: "30-35 g protein: skyr or quark + fruit + a handful of almonds. This is the feeding that makes 2500 kcal actually reachable." },
                { h: "8:30 pm", titre: "Dinner", kcal: "~700 kcal", detail: "40-45 g protein, high-volume vegetables, starches, and this is where most of your fats go (olive oil, avocado, oily fish)." },
                { h: "10:30 pm", titre: "Optional", kcal: "~200 kcal", detail: "If you are behind on daily protein: skyr or casein. Skip it if you already hit your target." }
            ]
        }
    },
    "seche": {
        fr: {
            intro: "En sèche, ta structure d'origine était bonne : 2 repas principaux permettent des assiettes volumineuses et rassasiantes. On garde le principe, on ajoute juste une collation pour monter les protéines (175-180 g/j, plus haut qu'avant : c'est ce qui protège le muscle en déficit) et on garde l'intra-training pour ne pas perdre en performance.",
            repas: [
                { h: "11h15", titre: "Optionnel", kcal: "~100 kcal", detail: "25 g de whey dans de l'eau. Facultatif : à jeun ça passe bien aussi en sèche." },
                { h: "12h-14h", titre: "Séance + intra-training", kcal: "~80 kcal", detail: "5 g de créatine + 20 g de glucides rapides. Même en déficit, garde-les : ils protègent tes performances, donc ton muscle." },
                { h: "14h15", titre: "Repas post-training", kcal: "~650 kcal", detail: "50 g de protéines + glucides. Le plus gros apport de glucides de la journée." },
                { h: "17h30", titre: "Collation", kcal: "~300 kcal", detail: "35 g de protéines : skyr 0 % + fruits. Haut en protéines, bas en calories." },
                { h: "20h30", titre: "Dîner", kcal: "~650 kcal", detail: "45 g de protéines, gros volume de légumes (satiété), féculents modérés, lipides ici. Plancher lipides : 60 g/jour — tes 40 g de l'an dernier étaient trop bas." }
            ]
        },
        en: {
            intro: "On a cut your original structure was fine: 2 main meals allow big, filling plates. We keep the principle and just add a snack to raise protein (175-180 g/day, higher than before: that is what protects muscle in a deficit) and keep the intra-workout drink to preserve performance.",
            repas: [
                { h: "11:15", titre: "Optional", kcal: "~100 kcal", detail: "25 g whey in water. Optional: training fasted works fine on a cut too." },
                { h: "12-2 pm", titre: "Session + intra-workout", kcal: "~80 kcal", detail: "5 g creatine + 20 g fast carbs. Keep them even in a deficit: they protect performance, therefore muscle." },
                { h: "2:15 pm", titre: "Post-workout meal", kcal: "~650 kcal", detail: "50 g protein + carbs. The largest carb feeding of the day." },
                { h: "5:30 pm", titre: "Snack", kcal: "~300 kcal", detail: "35 g protein: 0% skyr + fruit. High protein, low calorie." },
                { h: "8:30 pm", titre: "Dinner", kcal: "~650 kcal", detail: "45 g protein, high-volume vegetables (satiety), moderate starches, fats here. Fat floor: 60 g/day - your 40 g last year was too low." }
            ]
        }
    },
    "maintien": {
        fr: {
            intro: "En maintien / diet break, mange à ta faim autour de la même structure, sans compter. Le seul garde-fou : la pesée quotidienne et le plafond de +2 kg.",
            repas: [
                { h: "Libre", titre: "Structure libre", kcal: "~2250-2400 kcal", detail: "Garde 4 prises et 130-150 g de protéines par réflexe, mange le reste à l'appétit. Pèse-toi chaque matin : si la moyenne 7j dépasse le plafond de la phase, tu resserres." }
            ]
        },
        en: {
            intro: "On maintenance / diet break, eat to appetite around the same structure, without counting. The only guardrail: daily weigh-ins and the +2 kg ceiling.",
            repas: [
                { h: "Free", titre: "Free structure", kcal: "~2250-2400 kcal", detail: "Keep 4 feedings and 130-150 g protein out of habit, eat the rest to appetite. Weigh daily: if the 7-day average passes the phase ceiling, tighten up." }
            ]
        }
    }
};

// ===== CATALOGUE DES EXERCICES (journal des charges) =====
//
// Un nom propre (sans commentaire) par id de mouvement, utilisé par le
// journal pour afficher les alternatives et l'historique. Les noms du
// PROGRAMME, eux, restent ceux du jour (ils peuvent porter une consigne,
// ex. « (1 dégressive finale) »).
//   poulie : true → le journal propose le choix de la poignée et la hauteur
//            de la poulie pour cet exercice.
//   cran   : true → le journal propose de noter le cran (réglage du siège).
const EXERCICES_CATALOGUE = {
    // --- Pectoraux ---
    "developpe-couche-barre":      { fr: "Développé couché barre", en: "Barbell bench press" },
    "developpe-couche-halteres":   { fr: "Développé couché haltères", en: "Dumbbell bench press" },
    "machine-convergente":         { fr: "Machine convergente (couché)", en: "Converging chest press (flat)" },
    "dips-lestes":                 { fr: "Dips lestés", en: "Weighted dips" },
    "developpe-incline-halteres":  { fr: "Développé incliné haltères", en: "Incline dumbbell press" },
    "developpe-incline-barre":     { fr: "Développé incliné barre", en: "Incline barbell press" },
    "machine-inclinee":            { fr: "Machine convergente inclinée", en: "Incline converging machine press" },
    "ecarte-incline-pompes":       { fr: "Écarté incliné + pompes", en: "Incline fly + push-ups" },
    "ecarte-poulie":               { fr: "Écarté poulie vis-à-vis", en: "Cable chest fly", poulie: true },
    "pec-deck":                    { fr: "Chest fly (machine)", en: "Chest fly machine" },
    "ecarte-poulie-unilateral":    { fr: "Écarté poulie 1 bras", en: "One-arm cable fly", poulie: true },
    "ecarte-halteres-incline":     { fr: "Écarté haltères incliné", en: "Incline dumbbell fly" },
    // --- Épaules ---
    "developpe-militaire":         { fr: "Développé militaire haltères", en: "Dumbbell overhead press" },
    "developpe-halteres-assis":    { fr: "Développé haltères assis", en: "Seated dumbbell press" },
    "machine-epaules":             { fr: "Machine à épaules", en: "Shoulder press machine" },
    "developpe-arnold":            { fr: "Développé Arnold", en: "Arnold press" },
    "elevations-laterales":        { fr: "Élévations latérales haltères", en: "Dumbbell lateral raise" },
    "elevations-laterales-poulie": { fr: "Élévations latérales poulie", en: "Cable lateral raise", poulie: true },
    "machine-elevations-laterales":{ fr: "Machine élévations latérales", en: "Lateral raise machine" },
    "elevations-laterales-penche": { fr: "Élévations un bras penché", en: "One-arm leaning raise", poulie: true },
    "face-pull":                   { fr: "Face pull", en: "Face pull", poulie: true },
    "oiseau-poulie":               { fr: "Oiseau à la poulie", en: "Cable reverse fly", poulie: true },
    "rear-delt-machine":           { fr: "Machine deltoïdes postérieurs", en: "Rear delt machine" },
    "oiseau-halteres":             { fr: "Oiseau haltères", en: "Dumbbell reverse fly" },
    "elevation-frontale":          { fr: "Élévation frontale", en: "Front raise" },
    "elevation-frontale-poulie":   { fr: "Élévation frontale poulie", en: "Cable front raise", poulie: true },
    // --- Triceps ---
    "extension-triceps-poulie":    { fr: "Extension triceps poulie haute", en: "Cable triceps pushdown", poulie: true },
    "extension-overhead-poulie":   { fr: "Extension triceps overhead poulie", en: "Overhead cable triceps extension", poulie: true },
    "barre-au-front":              { fr: "Barre au front", en: "Skull crushers" },
    "dips-machine":                { fr: "Dips machine", en: "Machine dips" },
    "extension-nuque-haltere":     { fr: "Extension nuque haltère", en: "Overhead dumbbell extension" },
    // --- Dos ---
    "tractions":                   { fr: "Tractions", en: "Pull-ups" },
    "tirage-vertical-large":       { fr: "Tirage vertical prise large", en: "Wide-grip lat pulldown", poulie: true },
    "tractions-assistees":         { fr: "Tractions assistées", en: "Assisted pull-ups" },
    "tirage-vertical-unilateral":  { fr: "Tirage vertical unilatéral", en: "Single-arm lat pulldown", poulie: true },
    "tirage-vertical-serre-supination": { fr: "Tirage vertical serré", en: "Close-grip pulldown", poulie: true },
    "tirage-vertical-neutre":      { fr: "Tirage vertical prise neutre", en: "Neutral-grip pulldown", poulie: true },
    "pullover-poulie":             { fr: "Pull-over poulie haute", en: "Straight-arm cable pulldown", poulie: true },
    "rowing-barre":                { fr: "Rowing barre buste penché", en: "Barbell bent-over row" },
    "rowing-tbar":                 { fr: "Rowing T-bar", en: "T-bar row" },
    "rowing-haltere-un-bras":      { fr: "Rowing haltère un bras", en: "One-arm dumbbell row" },
    "rowing-machine-penche":       { fr: "Rowing machine buste appuyé", en: "Chest-supported machine row" },
    "tirage-horizontal-poulie":    { fr: "Tirage horizontal poulie basse", en: "Seated cable row", poulie: true },
    "tirage-horizontal-neutre":    { fr: "Tirage horizontal prise neutre", en: "Neutral-grip row", poulie: true },
    "rowing-machine-assis":        { fr: "Rowing machine assis", en: "Seated machine row" },
    "rowing-halteres-banc-incline":{ fr: "Rowing haltères banc incliné", en: "Chest-supported dumbbell row" },
    "shrugs":                      { fr: "Shrugs barre EZ", en: "EZ-bar shrugs" },
    "shrugs-halteres":             { fr: "Shrugs haltères", en: "Dumbbell shrugs" },
    "shrugs-machine":              { fr: "Shrugs machine", en: "Machine shrugs" },
    "shrugs-barre-guidee":         { fr: "Shrugs Smith machine", en: "Smith-machine shrugs" },
    // --- Biceps ---
    "curl-ez":                     { fr: "Curl barre EZ", en: "EZ-bar curl" },
    "curl-halteres-alterne":       { fr: "Curl haltères alterné", en: "Alternating dumbbell curl" },
    "curl-poulie-basse":           { fr: "Curl poulie basse", en: "Low-cable curl", poulie: true },
    "curl-machine":                { fr: "Curl machine", en: "Machine curl" },
    "curl-incline-ou-marteau":     { fr: "Curl incliné ou marteau", en: "Incline or hammer curl" },
    "curl-incline-halteres":       { fr: "Curl incliné haltères", en: "Incline dumbbell curl" },
    "curl-marteau":                { fr: "Curl marteau", en: "Hammer curl" },
    "curl-pupitre":                { fr: "Curl pupitre", en: "Preacher curl" },
    "curl-marteau-corde":          { fr: "Curl marteau à la corde", en: "Rope hammer curl", poulie: true },
    // --- Jambes ---
    "squat-barre":                 { fr: "Squat barre", en: "Barbell squat" },
    "hack-squat":                  { fr: "Hack squat", en: "Hack squat" },
    "squat-barre-guidee":          { fr: "Squat Smith machine", en: "Smith-machine squat" },
    "goblet-squat":                { fr: "Squat 1 haltère (goblet)", en: "One-dumbbell goblet squat" },
    "presse-cuisses":              { fr: "Presse à cuisses", en: "Leg press" },
    "presse-horizontale":          { fr: "Presse horizontale", en: "Horizontal leg press", cran: true },
    "presse-pieds-hauts":          { fr: "Presse pieds hauts", en: "Leg press, high feet" },
    "hack-squat-pieds-hauts":      { fr: "Hack squat pieds hauts", en: "High-foot hack squat" },
    "fentes-marchees":             { fr: "Fentes marchées", en: "Walking lunges" },
    "fentes-marchees-longues":     { fr: "Fentes marchées longues", en: "Long walking lunges" },
    "fentes-bulgares":             { fr: "Fentes bulgares", en: "Bulgarian split squat" },
    "split-squat-machine":         { fr: "Split squat machine", en: "Machine split squat" },
    "split-squat-statique":        { fr: "Split squat statique", en: "Static split squat" },
    "montees-banc":                { fr: "Montées sur banc", en: "Step-ups" },
    "leg-extension":               { fr: "Leg extension", en: "Leg extension" },
    "leg-extension-unilaterale":   { fr: "Leg extension unilatéral", en: "Single-leg extension" },
    "sissy-squat":                 { fr: "Sissy squat", en: "Sissy squat" },
    "rdl":                         { fr: "Soulevé de terre roumain", en: "Romanian deadlift" },
    "rdl-halteres":                { fr: "RDL haltères", en: "Dumbbell RDL" },
    "good-morning":                { fr: "Good morning", en: "Good morning" },
    "hip-hinge-machine":           { fr: "Hip hinge machine", en: "Machine hip hinge" },
    "hip-thrust":                  { fr: "Hip thrust barre", en: "Barbell hip thrust" },
    "hip-thrust-machine":          { fr: "Hip thrust machine", en: "Hip thrust machine" },
    "pont-fessier":                { fr: "Pont fessier lesté", en: "Weighted glute bridge" },
    "kickback-poulie":             { fr: "Kickback poulie", en: "Cable kickback", poulie: true },
    "leg-curl":                    { fr: "Leg curl", en: "Leg curl" },
    "nordic-curl":                 { fr: "Nordic curl", en: "Nordic curl" },
    "leg-curl-debout-unilateral":  { fr: "Leg curl debout unilatéral", en: "Single-leg standing curl" },
    "leg-curl-poulie":             { fr: "Leg curl poulie", en: "Cable leg curl", poulie: true },
    // --- Mollets ---
    "mollets-debout":              { fr: "Mollets debout", en: "Standing calf raise" },
    "mollets-presse":              { fr: "Mollets à la presse", en: "Leg-press calf raise" },
    "mollets-debout-machine":      { fr: "Mollets debout machine", en: "Standing calf machine" },
    "mollets-unilateral-haltere":  { fr: "Mollets unilatéral haltère", en: "Single-leg dumbbell calf raise" },
    "mollets-assis":               { fr: "Mollets assis", en: "Seated calf raise" },
    "mollets-debout-smith":        { fr: "Mollets debout Smith machine", en: "Standing Smith-machine calf raise" },
    "mollets-presse-genoux-flechis": { fr: "Mollets presse genoux fléchis", en: "Bent-knee calf press" },
    // --- Abdos / gainage ---
    "crunch-poulie":               { fr: "Crunch poulie haute", en: "Cable crunch", poulie: true },
    "crunch-machine":              { fr: "Crunch machine", en: "Machine crunch" },
    "crunch-decline-leste":        { fr: "Crunch décliné lesté", en: "Weighted decline crunch" },
    "releves-jambes-suspendu":     { fr: "Relevés de jambes suspendu", en: "Hanging leg raise" },
    "releves-genoux-chaise":       { fr: "Relevés de genoux chaise romaine", en: "Captain's chair knee raise" },
    "releves-jambes-sol":          { fr: "Relevés de jambes au sol", en: "Lying leg raise" },
    "roue-abdominale":             { fr: "Roue abdominale", en: "Ab wheel rollout" },
    "planche-dynamique":           { fr: "Planche dynamique", en: "Dynamic plank" },
    "rollout-swiss-ball":          { fr: "Rollout Swiss ball", en: "Swiss-ball rollout" },
    "pallof-press":                { fr: "Pallof press", en: "Pallof press", poulie: true },
    "planche-laterale":            { fr: "Planche latérale", en: "Side plank" },
    "dead-bug-leste":              { fr: "Dead bug lesté", en: "Weighted dead bug" },
    "farmer-walk-unilateral":      { fr: "Farmer's walk unilatéral", en: "Single-arm farmer's walk" },
    "russian-twist":               { fr: "Russian twist", en: "Russian twist" }
};

// ===== SALLES =====
// L'id est ce qui est stocké dans chaque séance : ne pas le renommer.
const SALLES = [
    { id: "anjos", nom: "Anjos" },
    { id: "arco-do-cego", nom: "Arco do Cego" }
];

// ===== TYPES DE PRISE =====
// Libellés dans langues.js : "journal.prise.<id>" (long) et "journal.priseCourt.<id>"
const PRISES = ["pronation", "supination", "neutre"];

// ===== POIGNÉES DE POULIE =====
// Libellés dans langues.js : "journal.grip.<id>". Icônes SVG 40×24 en
// currentColor (s'adaptent au thème clair/sombre).
const GRIPS = [
    { id: "triangle", svg: '<path d="M20 4 L11 17 M20 4 L29 17"/><circle cx="20" cy="4" r="2"/><circle cx="10" cy="19" r="3.2" fill="currentColor"/><circle cx="30" cy="19" r="3.2" fill="currentColor"/>' },
    { id: "corde", svg: '<path d="M20 3 Q7 5 10 18 M20 3 Q33 5 30 18"/><circle cx="10" cy="20" r="2.6" fill="currentColor"/><circle cx="30" cy="20" r="2.6" fill="currentColor"/>' },
    { id: "poignee", svg: '<circle cx="20" cy="3.5" r="2"/><path d="M20 5.5 L11 18 L29 18 Z"/><path d="M10 19.5h20" stroke-width="4"/>' },
    { id: "ergo", svg: '<path d="M5 9 Q10 19 20 12 Q30 19 35 9" stroke-width="4"/><circle cx="20" cy="11" r="1.6"/>' },
    { id: "barre-neutre", svg: '<path d="M7 16 L20 10 L33 16"/><path d="M3 13 L8 17 M37 13 L32 17" stroke-width="4"/>' },
    { id: "barre-coudee", svg: '<path d="M7 18 L20 7 L33 18"/><path d="M2 12 L7 19 M38 12 L33 19" stroke-width="4"/>' },
    { id: "barre-v", svg: '<path d="M8 7 L20 17 L32 7"/><circle cx="20" cy="18" r="2"/><path d="M4 5 L10 9 M36 5 L30 9" stroke-width="4"/>' }
];
