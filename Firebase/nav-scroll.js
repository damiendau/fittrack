// ===== NAV : CACHER AU SCROLL, RÉAFFICHER AU SCROLL INVERSE =====
//
// Depuis le passage à une section à la fois (vues.js), la nav est le
// principal moyen de changer de vue : la masquer dès 80 px de scroll
// devenait pénible, surtout sur mobile où il n'y a pas de mousemove
// pour la faire revenir.
//
// Nouveau comportement : elle disparaît quand on descend, et réapparaît
// dès qu'on remonte (motif classique). Plus le rappel au survol du haut
// de l'écran sur desktop.

const nav = document.querySelector("nav");
let dernierScroll = 0;

window.addEventListener("scroll", function() {
    const scrollActuel = window.scrollY;

    if (scrollActuel < 80) {
        // Près du haut : toujours visible
        nav.classList.remove("nav-cachee");
    } else if (scrollActuel > dernierScroll + 6) {
        // On descend franchement → masquer
        nav.classList.add("nav-cachee");
    } else if (scrollActuel < dernierScroll - 6) {
        // On remonte → réafficher
        nav.classList.remove("nav-cachee");
    }

    dernierScroll = scrollActuel;
}, { passive: true });

// Desktop : approcher le curseur du haut de l'écran la fait revenir
document.addEventListener("mousemove", function(event) {
    if (event.clientY < 60) {
        nav.classList.remove("nav-cachee");
    }
});
