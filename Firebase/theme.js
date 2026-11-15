// ===== THÈME CLAIR / SOMBRE =====

// On récupère le bouton
const btnTheme = document.getElementById('btn-theme');

// Au chargement : on vérifie si l'utilisateur avait choisi un thème
// localStorage.getItem renvoie null si la clé n'existe pas
const themeSauvegarde = localStorage.getItem('fittrack-theme');

// Si le thème sauvegardé est "clair", on l'applique tout de suite
if (themeSauvegarde === 'clair') {
    document.body.classList.add('theme-clair');
    btnTheme.textContent = '☀️';  // On montre le soleil = mode clair actif
}

// Au clic sur le bouton : on bascule
btnTheme.addEventListener('click', function() {
    // classList.toggle ajoute la classe si elle n'est pas là,
    // et la retire si elle y est. Pratique !
    document.body.classList.toggle('theme-clair');

    // On vérifie dans quel état on est APRÈS le toggle
    const estClair = document.body.classList.contains('theme-clair');

    // On change l'icône du bouton
    btnTheme.textContent = estClair ? '☀️' : '🌙';

    // On sauvegarde le choix dans localStorage
    localStorage.setItem('fittrack-theme', estClair ? 'clair' : 'sombre');
});
