// ===== SYSTÈME DE PROFILS ET LOCALSTORAGE =====

let profilActuel = null;     // Nom du profil actif
let donneesProfil = null;    // Données du profil actif
let entresSuivi = [];        // Entrées de suivi (raccourci)

// Quand chargerProfil() resoumet automatiquement le formulaire objectif
// pour recalculer l'affichage, on ne veut PAS créer un nouvel objectif
// daté d'aujourd'hui dans l'historique. Ce drapeau le signale.
let objectifSilencieux = false;

// ===== CACHE LOCAL DES PROFILS =====
// Les profils sont chargés depuis Firestore au login,
// puis stockés ici pour un accès rapide (synchrone).
// Chaque écriture met à jour le cache ET Firestore.
let profilsCache = {};

// Récupérer tous les profils (depuis le cache local)
function getTousProfils() {
    return profilsCache;
}

// Sauvegarder tous les profils (cache + Firestore)
function sauvegarderTousProfils(profils) {
    profilsCache = profils;
    // Écriture async vers Firestore (fire-and-forget)
    sauvegarderTousProfilsFirestore(profils).catch(function(err) {
        console.error("Erreur sauvegarde Firestore :", err);
    });
}

// Sauvegarder le profil actuel — VERSION QUI RENVOIE UNE PROMESSE.
// Nécessaire pour pouvoir dire à l'utilisateur si l'écriture a réussi ou
// échoué (le journal des charges affiche une confirmation explicite).
function sauvegarderProfilActuelAsync() {
    if (!profilActuel || !donneesProfil) {
        return Promise.reject(new Error("Aucun profil actif"));
    }
    profilsCache[profilActuel] = donneesProfil;
    return sauvegarderProfilFirestore(profilActuel, donneesProfil);
}

// Version "fire and forget" historique : tous les appels existants la
// conservent, on ne change pas leur comportement.
function sauvegarderProfilActuel() {
    sauvegarderProfilActuelAsync().catch(function(err) {
        console.error("Erreur sauvegarde profil Firestore :", err);
    });
}

// ===== SYNCHRONISATION DU POIDS DU PROFIL =====
//
// Le champ "Poids" du profil servait de base au calcul du métabolisme, de
// l'IMG et du TDEE — mais il fallait le mettre à jour À LA MAIN. Résultat :
// les calculs tournaient sur un poids périmé tant qu'on n'y pensait pas.
//
// Il se cale maintenant tout seul sur le suivi. On utilise la MOYENNE 7
// JOURS et non la pesée du jour : le poids quotidien oscille de ±1 kg, et
// un métabolisme qui sauterait d'un jour à l'autre n'aurait aucun sens.
function synchroniserPoidsProfil() {
    if (!donneesProfil || !Array.isArray(entresSuivi) || entresSuivi.length === 0) return false;
    if (typeof calculerMoyenne7j !== "function" || typeof isoAujourdhui !== "function") return false;

    const auj = isoAujourdhui();
    const passees = entresSuivi
        .filter(function(e) { return e.date <= auj && typeof e.poids === "number"; })
        .sort(function(a, b) { return a.date < b.date ? 1 : -1; });
    if (passees.length === 0) return false;

    const moy = calculerMoyenne7j(passees[0].date, entresSuivi);
    // Moins de 3 pesées dans la fenêtre : la moyenne n'est pas fiable,
    // on retombe sur la dernière pesée.
    const poidsRef = (moy && moy.n >= 3) ? Math.round(moy.valeur * 100) / 100 : passees[0].poids;

    const champ = document.querySelector("#poids");
    if (!champ) return false;
    if (Math.abs((parseFloat(champ.value) || 0) - poidsRef) < 0.005) return false;

    // Le formulaire profil plante s'il manque un champ obligatoire :
    // on ne le resoumet que s'il est complet.
    const genre = document.querySelector('input[name="genre"]:checked');
    const formule = document.querySelector('input[name="formule"]:checked');
    const age = document.querySelector("#age").value;
    const taille = document.querySelector("#taille").value;
    champ.value = poidsRef;
    if (!genre || !formule || !age || !taille) return true;

    formProfil.dispatchEvent(new Event("submit", { cancelable: true }));
    return true;
}

// Créer un profil vide
function creerProfilVide(nom) {
    return {
        nom: nom,
        profil: {
            genre: null,
            age: null,
            taille: null,
            poids: null,
            sports: [],
            formule: "harris"
        },
        objectif: {
            type: null,
            poidsCible: null,
            dateCible: null
        },
        // Historique DATÉ des objectifs — voir phases.js.
        // C'est ce qui garantit qu'un changement d'objectif ne réécrit
        // pas rétroactivement les lignes passées du tableau.
        objectifsHistorique: [],
        // Journal des charges soulevées — voir entrainement.js
        entrainements: [],
        suivi: []
    };
}

// ===== ÉCRAN DE SÉLECTION DE PROFIL =====
const ecranProfil = document.querySelector("#ecran-profil");
const listeProfils = document.querySelector("#liste-profils");
const inputNouveauProfil = document.querySelector("#nouveau-profil-nom");
const btnCreerProfil = document.querySelector("#btn-creer-profil");

function afficherEcranProfil() {
    ecranProfil.classList.remove("cache");
    // Cacher la nav et le contenu principal (on est sur l'écran de sélection)
    document.querySelector("nav").classList.add("cache");
    document.querySelector("main").classList.add("cache");
    const profils = getTousProfils();
    listeProfils.innerHTML = "";

    const noms = Object.keys(profils);

    if (noms.length === 0) {
        listeProfils.innerHTML = '<p class="fieldset-info">' + t("ecran.aucunProfil") + '</p>';
        return;
    }

    noms.forEach(function(nom) {
        const profil = profils[nom];
        const nbEntrees = profil.suivi ? profil.suivi.length : 0;
        const genre = profil.profil && profil.profil.genre ? profil.profil.genre : t("profil.nonDefini");

        const div = document.createElement("div");
        div.classList.add("profil-item");

        div.innerHTML = `
            <div class="profil-item-info" data-nom="${nom}">
                <div class="profil-item-nom">${nom}</div>
                <div class="profil-item-details">${genre} · ${nbEntrees} ${t("profil.entrees")}</div>
            </div>
            <div class="profil-item-actions">
                <button type="button" class="btn-supprimer-donnees" data-nom="${nom}">${t("profil.viderDonnees")}</button>
                <button type="button" class="btn-supprimer-profil" data-nom="${nom}">${t("profil.supprimer")}</button>
            </div>
        `;

        // Clic sur le profil pour le charger
        div.querySelector(".profil-item-info").addEventListener("click", function() {
            chargerProfil(nom);
        });

        // Bouton vider données
        div.querySelector(".btn-supprimer-donnees").addEventListener("click", function(e) {
            e.stopPropagation();
            afficherModal(
                t("modal.viderDonnees", nom),
                t("modal.viderAvertissement"),
                function() {
                    profilsCache[nom].suivi = [];
                    sauvegarderProfilFirestore(nom, profilsCache[nom]).catch(function(err) {
                        console.error("Erreur sauvegarde Firestore :", err);
                    });
                    afficherEcranProfil();
                }
            );
        });

        // Bouton supprimer profil
        div.querySelector(".btn-supprimer-profil").addEventListener("click", function(e) {
            e.stopPropagation();
            afficherModal(
                t("modal.supprimerProfil", nom),
                t("modal.supprimerAvertissement"),
                function() {
                    delete profilsCache[nom];
                    // Supprimer aussi dans Firestore
                    supprimerProfilFirestore(nom).catch(function(err) {
                        console.error("Erreur suppression Firestore :", err);
                    });
                    if (profilActuel === nom) {
                        profilActuel = null;
                        donneesProfil = null;
                    }
                    afficherEcranProfil();
                }
            );
        });

        listeProfils.appendChild(div);
    });
}

// Créer un nouveau profil
btnCreerProfil.addEventListener("click", function() {
    const nom = inputNouveauProfil.value.trim();
    if (!nom) return;

    const profils = getTousProfils();
    if (profils[nom]) {
        alert(t("alerte.profilExiste"));
        return;
    }

    profils[nom] = creerProfilVide(nom);
    sauvegarderTousProfils(profils);
    inputNouveauProfil.value = "";
    chargerProfil(nom);
});

// Charger un profil
function chargerProfil(nom) {
    const profils = getTousProfils();
    profilActuel = nom;
    donneesProfil = profils[nom];

    // Garde-fous pour les profils créés avant l'ajout de ces champs
    if (!Array.isArray(donneesProfil.suivi)) donneesProfil.suivi = [];
    if (!Array.isArray(donneesProfil.objectifsHistorique)) donneesProfil.objectifsHistorique = [];
    if (!Array.isArray(donneesProfil.entrainements)) donneesProfil.entrainements = [];

    entresSuivi = donneesProfil.suivi;

    // Installer / rafraîchir le plan de phases et nettoyer les objectifs
    // figés incohérents laissés par l'ancien bug (voir phases.js).
    migrerProfilVersPhases();

    // --- Réinitialiser tous les champs et résultats ---
    // Reset sports
    document.querySelectorAll('input[name="sports"]').forEach(function(cb) {
        cb.checked = false;
        cb.closest(".sport-item").classList.remove("actif");
        cb.closest(".sport-item").querySelector(".seances-sport").value = 3;
        cb.closest(".sport-item").querySelector(".kcal-sport").value = "";
    });

    // Reset radios
    document.querySelectorAll('input[name="genre"]').forEach(function(r) { r.checked = false; });
    document.querySelectorAll('input[name="type-objectif"]').forEach(function(r) { r.checked = false; });

    // Reset champs
    document.querySelector("#age").value = "";
    document.querySelector("#taille").value = "";
    document.querySelector("#poids").value = "";
    document.querySelector("#poids-cible").value = "";
    document.querySelector("#date-cible").value = "";

    // Reset résultats
    document.querySelector("#imc-graphique").style.display = "none";
    document.querySelector("#autres-resultats").innerHTML = "";
    document.querySelector("#resultats-objectif").innerHTML = "";

    // --- Remplir le formulaire profil ---
    if (donneesProfil.profil.genre) {
        const radioGenre = document.querySelector('input[name="genre"][value="' + donneesProfil.profil.genre + '"]');
        if (radioGenre) radioGenre.checked = true;
    }
    if (donneesProfil.profil.age) document.querySelector("#age").value = donneesProfil.profil.age;
    if (donneesProfil.profil.taille) document.querySelector("#taille").value = donneesProfil.profil.taille;
    if (donneesProfil.profil.poids) document.querySelector("#poids").value = donneesProfil.profil.poids;

    if (donneesProfil.profil.formule) {
        const radioFormule = document.querySelector('input[name="formule"][value="' + donneesProfil.profil.formule + '"]');
        if (radioFormule) radioFormule.checked = true;
    }

    // Restaurer les sports
    if (donneesProfil.profil.sports && donneesProfil.profil.sports.length > 0) {
        donneesProfil.profil.sports.forEach(function(sport) {
            const checkbox = document.querySelector('input[name="sports"][value="' + sport.nom + '"]');
            if (checkbox) {
                checkbox.checked = true;
                const sportItem = checkbox.closest(".sport-item");
                sportItem.classList.add("actif");
                sportItem.querySelector(".seances-sport").value = sport.seances;
                if (sport.kcal) sportItem.querySelector(".kcal-sport").value = sport.kcal;
            }
        });
    }

    // Restaurer l'objectif
    if (donneesProfil.objectif.type) {
        const radioObjectif = document.querySelector('input[name="type-objectif"][value="' + donneesProfil.objectif.type + '"]');
        if (radioObjectif) radioObjectif.checked = true;
    }
    if (donneesProfil.objectif.poidsCible) document.querySelector("#poids-cible").value = donneesProfil.objectif.poidsCible;
    if (donneesProfil.objectif.dateCible) document.querySelector("#date-cible").value = donneesProfil.objectif.dateCible;

    // Cacher l'écran profil, afficher la nav et le contenu principal
    ecranProfil.classList.add("cache");
    document.querySelector("nav").classList.remove("cache");
    document.querySelector("main").classList.remove("cache");

    // --- Simuler les soumissions pour recalculer tout ---
    // Recalculer le profil si les données existent
    if (donneesProfil.profil.genre && donneesProfil.profil.age && donneesProfil.profil.taille && donneesProfil.profil.poids) {
        formProfil.dispatchEvent(new Event("submit", { cancelable: true }));
    }

    // Recalculer l'objectif si les données existent.
    // objectifSilencieux = true → on recalcule l'AFFICHAGE sans ajouter
    // un nouvel enregistrement daté d'aujourd'hui dans l'historique.
    if (donneesProfil.objectif.type && donneesProfil.objectif.poidsCible && donneesProfil.objectif.dateCible) {
        objectifSilencieux = true;
        formObjectif.dispatchEvent(new Event("submit", { cancelable: true }));
        objectifSilencieux = false;
    }

    // Rafraîchir le tableau, les graphiques et l'entraînement
    rafraichirTableau();
    mettreAJourGraphiques();
    if (typeof rafraichirEntrainement === "function") rafraichirEntrainement();

    // Caler le poids du profil sur le suivi avant d'afficher quoi que ce soit
    if (typeof synchroniserPoidsProfil === "function") synchroniserPoidsProfil();

    // Afficher une seule section à la fois (voir vues.js).
    // À faire EN DERNIER : les graphiques doivent avoir été construits une
    // première fois avant qu'on masque leur conteneur.
    if (typeof initialiserVues === "function") initialiserVues();

    // Repas envoyés depuis Claude (connecteur) : intégration en arrière-plan,
    // puis écoute en direct de ce que les autres appareils écrivent
    rafraichirRepas();
    ecouterProfilFirestore(nom, rafraichirRepas, rafraichirRepas);
}

// ===== MODAL DE CONFIRMATION =====
function afficherModal(message, avertissement, onConfirm) {
    const overlay = document.createElement("div");
    overlay.classList.add("modal-overlay");

    overlay.innerHTML = `
        <div class="modal-box">
            <p>${message}</p>
            <p class="modal-warning">${avertissement}</p>
            <div class="modal-buttons">
                <button type="button" class="modal-btn-annuler">${t("modal.annuler")}</button>
                <button type="button" class="modal-btn-confirmer">${t("modal.confirmer")}</button>
            </div>
        </div>
    `;

    overlay.querySelector(".modal-btn-annuler").addEventListener("click", function() {
        overlay.remove();
    });

    overlay.querySelector(".modal-btn-confirmer").addEventListener("click", function() {
        overlay.remove();
        onConfirm();
    });

    document.body.appendChild(overlay);
}

// ===== FUSION DE PROFILS À L'IMPORT =====
//
// ⚠️ POURQUOI CETTE FONCTION EXISTE
// Avant, l'import faisait `profilsExistants[nom] = donnees[nom]`, c'est-à-dire
// un REMPLACEMENT COMPLET du profil (le commentaire disait "fusionner", mais
// le code écrasait tout). Scénario de perte de données réel :
//   1. tu saisis des pesées sur ton téléphone (elles partent dans Firestore)
//   2. tu saisis d'autres pesées ailleurs (mode local, autre navigateur...)
//   3. tu importes l'export du second → les pesées du téléphone disparaissent
//
// Maintenant on fusionne entrée par entrée, sur la clé qui les identifie
// (la date pour le suivi). Rien ne peut plus être perdu par un import.
// En cas de conflit sur une même date, la valeur IMPORTÉE gagne : c'est ce
// qu'on attend d'un import, qui sert aussi de restauration de sauvegarde.
function fusionnerProfil(existant, importe) {
    // Pas de profil local du même nom → rien à fusionner
    if (!existant) return importe;
    if (!importe) return existant;

    // Les métadonnées (profil, objectif) viennent de l'import : c'est la
    // version que l'utilisateur a choisi de restaurer.
    const fusionne = Object.assign({}, existant, importe);

    // --- suivi : fusion par date ---
    const parDate = {};
    (existant.suivi || []).forEach(function(e) { if (e && e.date) parDate[e.date] = e; });
    (importe.suivi || []).forEach(function(e) {
        if (!e || !e.date) return;
        // On conserve les champs de l'entrée existante que l'import ne
        // fournit pas (tour de taille saisi ailleurs, objectif figé...).
        parDate[e.date] = Object.assign({}, parDate[e.date] || {}, e);
    });
    fusionne.suivi = Object.keys(parDate).sort().map(function(d) { return parDate[d]; });

    // --- objectifsHistorique : fusion par date de début ---
    const parDebut = {};
    (existant.objectifsHistorique || []).forEach(function(o) { if (o && o.debut) parDebut[o.debut] = o; });
    (importe.objectifsHistorique || []).forEach(function(o) { if (o && o.debut) parDebut[o.debut] = o; });
    fusionne.objectifsHistorique = Object.keys(parDebut).sort().map(function(d) { return parDebut[d]; });

    // --- entrainements : fusion par date + type de séance ---
    const parSeance = {};
    const cle = function(s) { return s.date + "|" + s.jourCode; };
    (existant.entrainements || []).forEach(function(s) { if (s && s.date) parSeance[cle(s)] = s; });
    (importe.entrainements || []).forEach(function(s) { if (s && s.date) parSeance[cle(s)] = s; });
    fusionne.entrainements = Object.keys(parSeance).sort().map(function(k) { return parSeance[k]; });

    // --- planSeances (plan par défaut du journal) : fusion par jour ---
    if (existant.planSeances || importe.planSeances) {
        fusionne.planSeances = Object.assign({}, existant.planSeances || {}, importe.planSeances || {});
    }

    return fusionne;
}

// ===== MODALE D'INFORMATION (un seul bouton) =====
// afficherModal() sert aux confirmations (Annuler / Confirmer). Ici on a
// juste besoin d'annoncer un résultat — succès ou échec.
function afficherInfo(titre, message, type) {
    const overlay = document.createElement("div");
    overlay.classList.add("modal-overlay");

    const classe = (type === "erreur") ? "modal-info-erreur" : "modal-info-succes";
    const icone = (type === "erreur") ? "✕" : "✓";

    overlay.innerHTML = `
        <div class="modal-box modal-info ${classe}">
            <div class="modal-info-icone">${icone}</div>
            <p class="modal-info-titre">${titre}</p>
            <p class="modal-warning">${message}</p>
            <div class="modal-buttons">
                <button type="button" class="modal-btn-confirmer">OK</button>
            </div>
        </div>
    `;

    const fermer = function() { overlay.remove(); document.removeEventListener("keydown", surTouche); };
    const surTouche = function(e) { if (e.key === "Escape" || e.key === "Enter") fermer(); };

    overlay.querySelector(".modal-btn-confirmer").addEventListener("click", fermer);
    overlay.addEventListener("click", function(e) { if (e.target === overlay) fermer(); });
    document.addEventListener("keydown", surTouche);

    document.body.appendChild(overlay);
    overlay.querySelector(".modal-btn-confirmer").focus();
}

// ===== EXPORT / IMPORT =====
const btnExporter = document.querySelector("#btn-exporter");
const btnImporter = document.querySelector("#btn-importer");
const inputImport = document.querySelector("#input-import");

btnExporter.addEventListener("click", function() {
    const profils = getTousProfils();
    const json = JSON.stringify(profils, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const lien = document.createElement("a");
    lien.href = url;
    lien.download = "fittrack-backup-" + new Date().toISOString().split("T")[0] + ".json";
    lien.click();

    URL.revokeObjectURL(url);
});

btnImporter.addEventListener("click", function() {
    inputImport.click();
});

inputImport.addEventListener("change", function() {
    const fichier = this.files[0];
    if (!fichier) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const donnees = JSON.parse(e.target.result);

            // Vérification basique de la structure
            if (typeof donnees !== "object") {
                alert(t("alerte.fichierInvalide"));
                return;
            }

            afficherModal(
                t("modal.importer"),
                t("modal.importerAvertissement"),
                function() {
                    const profilsExistants = getTousProfils();
                    Object.keys(donnees).forEach(function(nom) {
                        profilsExistants[nom] = fusionnerProfil(profilsExistants[nom], donnees[nom]);
                    });
                    sauvegarderTousProfils(profilsExistants);
                    afficherEcranProfil();
                }
            );
        } catch (err) {
            alert(t("alerte.erreurLecture") + err.message);
        }
    };
    reader.readAsText(fichier);

    // Reset pour pouvoir reimporter le même fichier
    this.value = "";
});

// Bouton changer de profil
const btnChangerProfil = document.querySelector("#btn-changer-profil");
btnChangerProfil.addEventListener("click", function() {
    // Sauvegarder avant de changer
    sauvegarderProfilActuel();
    afficherEcranProfil();
});
