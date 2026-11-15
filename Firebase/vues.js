// ===== NAVIGATION PAR VUES (une section à la fois) =====
//
// POURQUOI
// --------
// Avant, les 5 sections étaient empilées verticalement : la page faisait
// plus de 11 000 px de haut. Pour passer du Suivi à l'Entraînement il
// fallait scroller à l'infini, et revenir en haut était pénible.
//
// Maintenant une seule section est affichée à la fois, et on passe de l'une
// à l'autre horizontalement : clic sur la nav, flèches ← →, ou balayage
// tactile. Le scroll vertical ne sert plus qu'au contenu de la section
// courante, ce qui reste normal (le programme d'entraînement est long).
//
// La section active est mémorisée dans localStorage : au rechargement,
// on revient là où on était.

const ORDRE_VUES = ["profil", "objectif", "suivi", "entrainement", "graphiques"];
let vueActive = null;

function indexVue(nom) {
    return ORDRE_VUES.indexOf(nom);
}

// Affiche une section et masque les autres.
// direction : "gauche" | "droite" | null (pas d'animation)
function afficherVue(nom, direction) {
    if (!ORDRE_VUES.includes(nom)) return;
    if (nom === vueActive) return;

    const precedente = vueActive;
    vueActive = nom;

    ORDRE_VUES.forEach(function(v) {
        const section = document.querySelector("#" + v);
        if (!section) return;
        if (v === nom) {
            section.classList.add("vue-active");
            section.classList.remove("vue-inactive");
        } else {
            section.classList.remove("vue-active");
            section.classList.add("vue-inactive");
        }
    });

    // Animation d'entrée
    const active = document.querySelector("#" + nom);
    if (active && direction) {
        active.classList.remove("entre-gauche", "entre-droite");
        // reflow pour rejouer l'animation
        void active.offsetWidth;
        active.classList.add(direction === "gauche" ? "entre-gauche" : "entre-droite");
    }

    // Surligner l'onglet de nav correspondant
    document.querySelectorAll("nav a[href^='#']").forEach(function(a) {
        a.classList.toggle("nav-actif", a.getAttribute("href") === "#" + nom);
    });

    // Mettre à jour les flèches et le fil d'ariane
    majControlesVues();

    // Mémoriser
    try { localStorage.setItem("fittrack-vue", nom); } catch (e) {}

    // Remonter en haut de la nouvelle section
    window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });

    // ⚠️ Chart.js ne peut pas dimensionner un canvas dans un conteneur
    // masqué (display:none → largeur 0). Il faut donc redessiner les
    // graphiques au moment où la section devient visible, sinon ils
    // apparaissent écrasés ou vides.
    if (nom === "graphiques" && typeof mettreAJourGraphiques === "function") {
        setTimeout(mettreAJourGraphiques, 30);
    }

    // Idem pour le tableau : ses largeurs de colonnes se calculent à l'affichage
    if (nom === "suivi" && typeof rafraichirTableau === "function") {
        setTimeout(rafraichirTableau, 0);
    }

    if (precedente === null) return; // premier affichage, pas d'annonce
}

function vueSuivante() {
    const i = indexVue(vueActive);
    if (i < ORDRE_VUES.length - 1) afficherVue(ORDRE_VUES[i + 1], "droite");
}

function vuePrecedente() {
    const i = indexVue(vueActive);
    if (i > 0) afficherVue(ORDRE_VUES[i - 1], "gauche");
}

// ===== BARRE DE CONTRÔLE (flèches + position) =====
function majControlesVues() {
    const i = indexVue(vueActive);
    const prec = document.querySelector("#vue-prec");
    const suiv = document.querySelector("#vue-suiv");
    const pos = document.querySelector("#vue-position");
    const titrePrec = document.querySelector("#vue-titre-prec");
    const titreSuiv = document.querySelector("#vue-titre-suiv");

    if (prec) prec.disabled = (i <= 0);
    if (suiv) suiv.disabled = (i >= ORDRE_VUES.length - 1);

    if (titrePrec) titrePrec.textContent = i > 0 ? t("nav." + ORDRE_VUES[i - 1]) : "";
    if (titreSuiv) titreSuiv.textContent = i < ORDRE_VUES.length - 1 ? t("nav." + ORDRE_VUES[i + 1]) : "";

    if (pos) {
        pos.innerHTML = "";
        ORDRE_VUES.forEach(function(v, k) {
            const point = document.createElement("button");
            point.type = "button";
            point.className = "vue-point" + (k === i ? " actif" : "");
            point.setAttribute("data-vue", v);
            point.title = t("nav." + v);
            pos.appendChild(point);
        });
    }
}

// ===== BRANCHEMENT =====
document.addEventListener("DOMContentLoaded", function() {
    // Injecter la barre de contrôle en bas du contenu principal
    const main = document.querySelector("main");
    if (main && !document.querySelector("#vue-controles")) {
        const barre = document.createElement("div");
        barre.id = "vue-controles";
        barre.innerHTML =
            '<button type="button" id="vue-prec" class="vue-fleche">' +
            '<span class="vue-chevron">&#8592;</span><span id="vue-titre-prec"></span></button>' +
            '<div id="vue-position" class="vue-position"></div>' +
            '<button type="button" id="vue-suiv" class="vue-fleche">' +
            '<span id="vue-titre-suiv"></span><span class="vue-chevron">&#8594;</span></button>';
        main.appendChild(barre);
    }

    // Clics sur la nav → changer de vue au lieu de scroller
    document.querySelectorAll("nav a[href^='#']").forEach(function(a) {
        a.addEventListener("click", function(e) {
            e.preventDefault();
            const cible = a.getAttribute("href").slice(1);
            const dir = indexVue(cible) > indexVue(vueActive) ? "droite" : "gauche";
            afficherVue(cible, dir);
        });
    });

    // Flèches de la barre + points de position
    document.addEventListener("click", function(e) {
        if (e.target.closest("#vue-prec")) { vuePrecedente(); return; }
        if (e.target.closest("#vue-suiv")) { vueSuivante(); return; }
        const point = e.target.closest(".vue-point");
        if (point) {
            const cible = point.getAttribute("data-vue");
            const dir = indexVue(cible) > indexVue(vueActive) ? "droite" : "gauche";
            afficherVue(cible, dir);
        }
    });

    // Flèches du clavier — sauf quand on est dans un champ de saisie
    document.addEventListener("keydown", function(e) {
        const dansUnChamp = e.target.matches("input, textarea, select") ||
                            e.target.isContentEditable;
        if (dansUnChamp) return;
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        if (e.key === "ArrowRight") vueSuivante();
        else if (e.key === "ArrowLeft") vuePrecedente();
    });

    // Balayage tactile horizontal (téléphone / tablette).
    // Convention mobile de carrousel : doigt vers la gauche = section suivante.
    let xDepart = null, yDepart = null;
    document.addEventListener("touchstart", function(e) {
        if (e.touches.length !== 1) return;
        xDepart = e.touches[0].clientX;
        yDepart = e.touches[0].clientY;
    }, { passive: true });

    document.addEventListener("touchend", function(e) {
        if (xDepart === null) return;
        const dx = e.changedTouches[0].clientX - xDepart;
        const dy = e.changedTouches[0].clientY - yDepart;
        xDepart = null;
        // Seuil de 70 px, et le geste doit être franchement horizontal
        // (sinon on capturerait le scroll vertical normal)
        if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.8) return;
        // Ne pas déclencher si le geste part d'une zone scrollable
        // horizontalement (le tableau de suivi, par exemple)
        if (e.target.closest(".tableau-container")) return;
        if (dx < 0) vueSuivante(); else vuePrecedente();
    }, { passive: true });

    // ===== BALAYAGE DEUX DOIGTS SUR TRACKPAD (Mac / Windows) =====
    //
    // Un balayage horizontal à deux doigts arrive sous forme d'événements
    // `wheel` avec un `deltaX`. Comportement demandé :
    //   deux doigts vers la GAUCHE → section de gauche (précédente)
    //   deux doigts vers la DROITE → section de droite (suivante)
    //
    // ⚠️ Le SIGNE de deltaX pour un même geste physique dépend du réglage
    // "défilement naturel" du système, qui n'a pas la même valeur par
    // défaut sur Mac (naturel activé) et Windows (désactivé) :
    //   Mac naturel   : deux doigts vers la gauche → deltaX > 0
    //   Windows trad. : deux doigts vers la gauche → deltaX < 0
    // On choisit donc le mapping selon l'OS. Si un jour ça part dans le
    // mauvais sens (réglage inversé), c'est cette ligne qu'il faut retourner.
    const estMac = (function() {
        const p = (navigator.userAgentData && navigator.userAgentData.platform) ||
                  navigator.platform || navigator.userAgent || "";
        return /mac/i.test(p);
    })();

    let accX = 0, resetTimer = null, verrou = false;
    document.addEventListener("wheel", function(e) {
        // Geste franchement horizontal uniquement — sinon on laisse le
        // scroll vertical normal se faire (et on ne preventDefault surtout pas).
        if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
        // Ne pas voler le scroll horizontal du tableau de suivi.
        // (e.target peut être `document` sur un événement synthétique → il
        // n'a pas de .closest, d'où le garde-fou.)
        if (e.target && typeof e.target.closest === "function" &&
            e.target.closest(".tableau-container")) return;

        // Empêcher la navigation back/forward du navigateur sur ce geste
        e.preventDefault();
        if (verrou) return;

        accX += e.deltaX;
        clearTimeout(resetTimer);
        resetTimer = setTimeout(function() { accX = 0; }, 180);

        // Seuil : évite les micro-déclenchements pendant un scroll presque vertical
        if (Math.abs(accX) < 80) return;

        const versLaGauche = estMac ? (accX > 0) : (accX < 0);
        if (versLaGauche) vuePrecedente();
        else vueSuivante();

        // Un balayage = un changement : on verrouille brièvement
        accX = 0;
        verrou = true;
        setTimeout(function() { verrou = false; }, 600);
    }, { passive: false });
});

// Appelé par chargerProfil() une fois le profil en place
function initialiserVues() {
    let depart = "suivi"; // la vue la plus utile au quotidien
    try {
        const memorisee = localStorage.getItem("fittrack-vue");
        if (memorisee && ORDRE_VUES.includes(memorisee)) depart = memorisee;
    } catch (e) {}
    vueActive = null;
    afficherVue(depart, null);
}
