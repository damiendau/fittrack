// ===== MODE LOCAL — FITTRACK SANS FIREBASE =====
//
// POURQUOI CE FICHIER EXISTE
// --------------------------
// Le déploiement Firebase Hosting n'est possible que depuis un poste
// précis. Sans ce fichier, toute modification est inutilisable jusqu'au
// prochain déploiement. Ici, l'app tourne entièrement en local :
// les profils sont stockés dans le localStorage du navigateur.
//
// COMMENT L'ACTIVER
// -----------------
// Trois façons, par ordre de commodité :
//   1. Ajouter ?local à l'URL         → http://localhost:8777/index.html?local
//   2. Ouvrir le fichier directement  → file:///.../index.html  (détecté d'office)
//   3. Bouton "Mode local" sur l'écran de connexion
//
// CE QUI CHANGE
// -------------
//   - Pas de connexion Google : on entre directement.
//   - Les données vivent dans le localStorage de CE navigateur, pas dans
//     Firestore. Elles ne se synchronisent donc pas avec la version en ligne.
//   - Le flux normal reste : "Importer des données" (ton export JSON) pour
//     démarrer, "Exporter" pour récupérer un fichier à réimporter ailleurs.
//
// ⚠️ Le localStorage est propre à un navigateur et à un profil de navigateur.
// Vider les données de navigation l'effacera. Exporte régulièrement.

// Détection du mode + POURQUOI il est actif. On la fait AVANT
// firebase-config.js, qui lit MODE_LOCAL.
//
// La raison compte : en "file", passer en ligne est IMPOSSIBLE (le
// protocole file:// force toujours le mode local, et la popup Google y est
// de toute façon interdite). En "param"/"flag", on est en http:// et on
// peut réellement rebasculer en ligne. Le bandeau s'adapte en conséquence.
const RAISON_LOCAL = (function() {
    try {
        if (location.protocol === "file:") return "file";
        const params = new URLSearchParams(location.search);
        if (params.has("local")) return "param";
        // Choix mémorisé via le bouton de l'écran de connexion
        if (localStorage.getItem("fittrack-mode") === "local") return "flag";
    } catch (e) {
        // Si localStorage est inaccessible, on reste en mode Firebase
    }
    return null;
})();

const MODE_LOCAL = RAISON_LOCAL !== null;

const CLE_STOCKAGE = "fittrack-profils-local";

// ===== IMPLÉMENTATION LOCALE DES 6 FONCTIONS DE firebase-config.js =====
// Mêmes signatures, même contrat (les fonctions Firestore sont async),
// pour que le reste de l'app n'ait pas à savoir dans quel mode il tourne.

function lireStockageLocal() {
    try {
        const brut = localStorage.getItem(CLE_STOCKAGE);
        return brut ? JSON.parse(brut) : {};
    } catch (e) {
        console.error("[local] lecture impossible :", e);
        return {};
    }
}

function ecrireStockageLocal(profils) {
    try {
        localStorage.setItem(CLE_STOCKAGE, JSON.stringify(profils));
        return true;
    } catch (e) {
        // Le quota localStorage tourne autour de 5 Mo. Un suivi de plusieurs
        // années reste très en dessous, mais on prévient au cas où.
        console.error("[local] écriture impossible :", e);
        alert("Sauvegarde locale impossible (quota du navigateur ?). Exporte tes données pour ne rien perdre.");
        return false;
    }
}

function installerBackendLocal() {
    // Faux objet auth : l'app attend onAuthStateChanged + currentUser
    window.auth = {
        currentUser: { uid: "local", email: "local" },
        onAuthStateChanged: function(callback) {
            // On signale immédiatement un utilisateur "connecté"
            setTimeout(function() {
                callback({ uid: "local", email: "local" });
            }, 0);
        }
    };

    window.connexionGoogle = function() { return Promise.resolve(); };
    window.deconnexion = function() { return Promise.resolve(); };

    window.getTousProfilsFirestore = async function() {
        return lireStockageLocal();
    };

    window.sauvegarderProfilFirestore = async function(nom, donnees) {
        const profils = lireStockageLocal();
        profils[nom] = donnees;
        return ecrireStockageLocal(profils);
    };

    window.supprimerProfilFirestore = async function(nom) {
        const profils = lireStockageLocal();
        delete profils[nom];
        return ecrireStockageLocal(profils);
    };

    window.sauvegarderTousProfilsFirestore = async function(profils) {
        return ecrireStockageLocal(profils);
    };

    // Le connecteur Claude écrit dans Firestore : rien à recevoir en mode local.
    window.actualiserProfilFirestore = async function() {};
    window.ecouterProfilFirestore = function() {};
    window.arreterEcouteProfil = function() {};
    window.lireRepasEnAttenteFirestore = async function() { return {}; };
    window.integrerRepasFirestore = async function() { return { modifie: false }; };
    window.retirerRepasEnAttenteFirestore = async function() {};

    console.info("[FitTrack] Mode LOCAL actif — données dans le localStorage, pas dans Firestore.");
}

if (MODE_LOCAL) {
    installerBackendLocal();
}

// ===== BANDEAU + BOUTON DE BASCULE =====
// Un mode de stockage silencieux est un piège : on croit sauvegarder en ligne
// alors que tout reste dans le navigateur. On l'affiche donc toujours.
document.addEventListener("DOMContentLoaded", function() {
    if (MODE_LOCAL) {
        const bandeau = document.createElement("div");
        bandeau.id = "bandeau-local";

        // Le bandeau doit suivre la langue de l'app. On ne peut pas passer par
        // t() : ce fichier se charge avant langues.js. On résout donc à la main
        // au moment du DOMContentLoaded, où langueActive existe déjà.
        const EN = (typeof langueActive !== "undefined" && langueActive === "en");

        if (RAISON_LOCAL === "file") {
            // Ouvert en file:// : passer en ligne est impossible ici.
            // On ne montre PAS de bouton qui ne pourrait rien faire ;
            // on explique comment obtenir la version synchronisée.
            bandeau.innerHTML = EN
                ? '<strong>Local mode</strong> (file opened directly) — your data stays in ' +
                  'this browser, not in Firestore, and this page always shows your latest ' +
                  'version of the code. For the version synced across devices, open the app ' +
                  'from its Firebase address (fittrack-001.web.app) once redeployed. ' +
                  'Remember to <em>Export</em> regularly.'
                : '<strong>Mode local</strong> (fichier ouvert directement) — ' +
                  'tes données restent dans ce navigateur, pas dans Firestore, et ' +
                  "cette page affiche toujours ta dernière version du code. " +
                  'Pour la version synchronisée entre appareils, ouvre l\'app depuis ' +
                  'son adresse Firebase (fittrack-001.web.app) une fois redéployée. ' +
                  'Pense à <em>Exporter</em> régulièrement.';
            document.body.insertBefore(bandeau, document.body.firstChild);
            return;
        }

        bandeau.innerHTML = EN
            ? '<strong>Local mode</strong> — your data is saved in this browser only, ' +
              'not in Firestore. Remember to <em>Export</em> regularly. ' +
              '<button type="button" id="btn-quitter-local">Switch back online</button>'
            : '<strong>Mode local</strong> — tes données sont enregistrées dans ce navigateur uniquement, ' +
              'pas dans Firestore. Pense à <em>Exporter</em> régulièrement. ' +
              '<button type="button" id="btn-quitter-local">Repasser en ligne</button>';
        document.body.insertBefore(bandeau, document.body.firstChild);

        const btn = document.getElementById("btn-quitter-local");
        if (btn) {
            btn.addEventListener("click", function() {
                // Le bouton fonctionnait déjà, mais sans rien expliquer :
                // on atterrissait sur l'écran de connexion Google et les
                // données locales disparaissaient de la vue, ce qui donnait
                // l'impression que le clic n'avait rien fait. On annonce
                // donc ce qui va se passer.
                const profils = lireStockageLocal();
                const noms = Object.keys(profils);
                let nbEntrees = 0;
                noms.forEach(function(n) {
                    if (profils[n] && Array.isArray(profils[n].suivi)) {
                        nbEntrees += profils[n].suivi.length;
                    }
                });

                const basculer = function() {
                    localStorage.removeItem("fittrack-mode");
                    location.href = location.origin + location.pathname;
                };

                if (nbEntrees === 0 || typeof afficherModal !== "function") {
                    basculer();
                    return;
                }

                afficherModal(
                    t("local.quitterTitre", nbEntrees),
                    t("local.quitterAvertissement"),
                    basculer
                );
            });
        }
    } else {
        // Sur l'écran de connexion, proposer la bascule vers le mode local.
        const zone = document.querySelector(".profil-actions-globales")
                  || document.querySelector(".connexion-container");
        if (!zone) return;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn-secondaire";
        btn.id = "btn-passer-local";
        btn.textContent = (typeof langueActive !== "undefined" && langueActive === "en")
            ? "Use in local mode (no sign-in)"
            : "Utiliser en mode local (sans connexion)";
        btn.addEventListener("click", function() {
            localStorage.setItem("fittrack-mode", "local");
            location.reload();
        });
        zone.appendChild(btn);
    }
});
