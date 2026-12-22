// ===== INITIALISATION AVEC FIREBASE AUTH =====
//
// Au lieu d'afficher directement l'écran profil, on attend que
// Firebase nous dise si l'utilisateur est connecté ou non.
// onAuthStateChanged se déclenche :
//   - Au chargement de la page (vérifie la session existante)
//   - Après une connexion
//   - Après une déconnexion

const ecranConnexion = document.getElementById("ecran-connexion");
const btnConnexionGoogle = document.getElementById("btn-connexion-google");
const btnDeconnexion = document.getElementById("btn-deconnexion");
const connexionErreur = document.getElementById("connexion-erreur");

auth.onAuthStateChanged(async function(user) {
    if (user) {
        // ✅ Utilisateur connecté — on charge ses données depuis Firestore
        try {
            profilsCache = await getTousProfilsFirestore();
        } catch (err) {
            console.error("Erreur chargement profils :", err);
            profilsCache = {};
        }

        // Masquer l'écran de connexion, afficher les profils
        ecranConnexion.classList.add("cache");
        afficherEcranProfil();
    } else {
        // ❌ Pas connecté — afficher l'écran de connexion
        ecranConnexion.classList.remove("cache");
        ecranProfil.classList.add("cache");
        document.querySelector("main").classList.add("cache");
        document.querySelector("nav").classList.add("cache");
    }
});

// Bouton "Se connecter avec Google"
btnConnexionGoogle.addEventListener("click", async function() {
    connexionErreur.textContent = "";
    try {
        await connexionGoogle();
        // onAuthStateChanged se déclenchera automatiquement
    } catch (err) {
        console.error("Erreur connexion :", err);
        connexionErreur.textContent = t("connexion.erreur");
    }
});

// Bouton "Se déconnecter"
btnDeconnexion.addEventListener("click", async function() {
    try {
        arreterEcouteProfil();
        await deconnexion();
        // onAuthStateChanged se déclenchera automatiquement
        profilsCache = {};
        profilActuel = null;
        donneesProfil = null;
    } catch (err) {
        console.error("Erreur déconnexion :", err);
    }
});

// ===== SÉLECTION DE LANGUE =====

// On récupère tous les boutons drapeaux
const btnsLangue = document.querySelectorAll('.btn-langue');

// Au clic sur un drapeau : changer la langue
btnsLangue.forEach(function(btn) {
    btn.addEventListener('click', function() {
        // Récupérer la langue du bouton cliqué (data-langue="fr" ou "en")
        const nouvelleLang = this.getAttribute('data-langue');

        // Si c'est déjà la langue active, on ne fait rien
        if (nouvelleLang === langueActive) return;

        // Mettre à jour la langue active
        langueActive = nouvelleLang;

        // Sauvegarder dans localStorage
        localStorage.setItem('fittrack-langue', langueActive);

        // Mettre à jour le style des drapeaux (actif/inactif)
        btnsLangue.forEach(function(b) { b.classList.remove('actif'); });
        this.classList.add('actif');

        // Appliquer la traduction sur toute la page !
        appliquerLangue();

        // Re-afficher l'écran profil s'il est visible
        // (pour traduire les boutons "Vider données", "Supprimer", etc.)
        if (!ecranProfil.classList.contains('cache')) {
            afficherEcranProfil();
        }
    });
});

// Au chargement : appliquer la langue sauvegardée
// et mettre le bon drapeau en surbrillance
if (langueActive !== 'fr') {
    btnsLangue.forEach(function(b) { b.classList.remove('actif'); });
    document.querySelector('.btn-langue[data-langue="' + langueActive + '"]').classList.add('actif');
}
