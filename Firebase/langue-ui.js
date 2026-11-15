// ===== SYSTÈME DE LANGUE =====

// La langue active — "fr" par défaut, ou celle sauvegardée
let langueActive = localStorage.getItem('fittrack-langue') || 'fr';

// Applique la langue sur tous les éléments qui ont data-i18n
// C'est la fonction clé du système de traduction !
function appliquerLangue() {
    // 1. Traduire les textes statiques (data-i18n dans le HTML)
    document.querySelectorAll('[data-i18n]').forEach(function(el) {
        const cle = el.getAttribute('data-i18n');
        el.textContent = t(cle);
    });

    // 2. Traduire les placeholders (data-i18n-placeholder)
    document.querySelectorAll('[data-i18n-placeholder]').forEach(function(el) {
        const cle = el.getAttribute('data-i18n-placeholder');
        el.placeholder = t(cle);
    });

    // 3. Mettre à jour le titre de la page
    document.title = "FitTrack - " + (langueActive === 'fr' ? 'Suivi Fitness' : 'Fitness Tracker');

    // 4. Mettre à jour l'attribut lang du HTML
    document.documentElement.lang = langueActive;

    // 5. Rafraîchir le contenu dynamique (tableau, graphiques, résultats)
    // On utilise un flag pour éviter de rafraîchir avant que tout soit initialisé
    if (typeof rafraichirTableau === 'function' && profilActuel) {
        mettreAJourNavigation();
        rafraichirTableau();
        mettreAJourGraphiques();
        // Section entraînement (le brouillon du journal est conservé)
        if (typeof rafraichirEntrainement === 'function') rafraichirEntrainement();

        // Re-soumettre les formulaires si les données existent
        // pour recalculer les résultats dans la bonne langue
        if (donneesProfil && donneesProfil.profil.genre && donneesProfil.profil.age) {
            formProfil.dispatchEvent(new Event("submit", { cancelable: true }));
        }
        if (donneesProfil && donneesProfil.objectif.type && donneesProfil.objectif.poidsCible) {
            formObjectif.dispatchEvent(new Event("submit", { cancelable: true }));
        }
    }
}
