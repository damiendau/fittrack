// ===== SECTION GRAPHIQUES =====

let graphiquePoids = null;
let graphiqueKcal = null;
let graphiqueTaille = null;
let vueActuelle = "journaliere";

const btnJournalier = document.querySelector("#vue-journaliere");
const btnMensuel = document.querySelector("#vue-mensuelle");

btnJournalier.addEventListener("click", function() {
    vueActuelle = "journaliere";
    btnJournalier.classList.add("actif");
    btnMensuel.classList.remove("actif");
    mettreAJourGraphiques();
});

btnMensuel.addEventListener("click", function() {
    vueActuelle = "mensuelle";
    btnMensuel.classList.add("actif");
    btnJournalier.classList.remove("actif");
    mettreAJourGraphiques();
});

function donneesJournalieres() {
    const triees = [...entresSuivi].sort(function(a, b) {
        return new Date(a.date) - new Date(b.date);
    });

    const labels = [], poidsReels = [], poidsObjectifs = [], kcalIngerees = [], kcalObjectifs = [], moyennes7j = [];

    triees.forEach(function(entree) {
        labels.push(formaterDate(entree.date));
        poidsReels.push(entree.poids);
        const poidsObj = calculerPoidsObjectifADate(entree.date);
        poidsObjectifs.push(poidsObj ? parseFloat(poidsObj.toFixed(1)) : null);
        kcalIngerees.push(entree.kcal || null);

        // Objectif kcal résolu DATE PAR DATE (avant : une seule valeur pour
        // tout l'historique, donc une ligne plate qui mentait sur le passé).
        kcalObjectifs.push(kcalObjectifPourEntree(entree));

        // Moyenne glissante 7j : la vraie courbe de tendance
        const moy = calculerMoyenne7j(entree.date, triees);
        moyennes7j.push(moy ? parseFloat(moy.valeur.toFixed(2)) : null);
    });

    return { labels, poidsReels, poidsObjectifs, kcalIngerees, kcalObjectifs, moyennes7j };
}

function donneesMensuelles() {
    const parMois = {};

    entresSuivi.forEach(function(entree) {
        const d = new Date(entree.date);
        const cle = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, '0');

        if (!parMois[cle]) {
            parMois[cle] = { poids: [], kcal: [], dates: [], mois: d.getMonth(), annee: d.getFullYear() };
        }

        parMois[cle].poids.push(entree.poids);
        if (entree.kcal) parMois[cle].kcal.push(entree.kcal);
        parMois[cle].dates.push(entree.date);
    });

    const cles = Object.keys(parMois).sort();
    const labels = [], poidsReels = [], poidsObjectifs = [], kcalIngerees = [], kcalObjectifs = [], moyennes7j = [];

    cles.forEach(function(cle) {
        const data = parMois[cle];
        labels.push(getNomsMois()[data.mois] + " " + data.annee);

        const moyPoids = data.poids.reduce(function(a, b) { return a + b; }, 0) / data.poids.length;
        poidsReels.push(parseFloat(moyPoids.toFixed(1)));

        const dateMilieu = data.dates[Math.floor(data.dates.length / 2)];
        const poidsObj = calculerPoidsObjectifADate(dateMilieu);
        poidsObjectifs.push(poidsObj ? parseFloat(poidsObj.toFixed(1)) : null);

        if (data.kcal.length > 0) {
            const moyKcal = data.kcal.reduce(function(a, b) { return a + b; }, 0) / data.kcal.length;
            kcalIngerees.push(Math.round(moyKcal));
        } else {
            kcalIngerees.push(null);
        }

        // Objectif kcal du milieu du mois (résolu par l'historique daté)
        const objMois = getObjectifPourDate(dateMilieu);
        kcalObjectifs.push(objMois && objMois.kcal != null ? objMois.kcal : null);

        // En vue mensuelle, la moyenne du mois EST déjà un lissage :
        // on réutilise la moyenne des poids du mois.
        moyennes7j.push(parseFloat(moyPoids.toFixed(2)));
    });

    return { labels, poidsReels, poidsObjectifs, kcalIngerees, kcalObjectifs, moyennes7j };
}

const optionsCommunes = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: {
            labels: { color: '#e0e0e0', font: { size: 12 } }
        }
    },
    scales: {
        x: {
            ticks: { color: '#888', maxRotation: 45 },
            grid: { color: 'rgba(255,255,255,0.05)' }
        },
        y: {
            ticks: { color: '#888' },
            grid: { color: 'rgba(255,255,255,0.05)' }
        }
    }
};

function mettreAJourGraphiques() {
    const messageVide = document.querySelector("#graphique-vide");
    const cartePoids = document.querySelectorAll(".graphique-carte")[0];
    const carteKcal = document.querySelectorAll(".graphique-carte")[1];

    const carteTailleRef = document.querySelector("#carte-taille");

    if (entresSuivi.length === 0) {
        messageVide.style.display = "block";
        cartePoids.style.display = "none";
        carteKcal.style.display = "none";
        if (carteTailleRef) carteTailleRef.style.display = "none";
        return;
    }

    messageVide.style.display = "none";
    cartePoids.style.display = "block";
    carteKcal.style.display = "block";

    const donnees = vueActuelle === "journaliere" ? donneesJournalieres() : donneesMensuelles();

    if (graphiquePoids) graphiquePoids.destroy();
    if (graphiqueKcal) graphiqueKcal.destroy();

    const ctxPoids = document.querySelector("#graphique-poids").getContext("2d");
    graphiquePoids = new Chart(ctxPoids, {
        type: "line",
        data: {
            labels: donnees.labels,
            datasets: [
                // Le poids du jour est du BRUIT (±1 kg) : on le montre en
                // arrière-plan, discret, juste pour le contexte.
                {
                    label: t("graphiques.poidsReel"),
                    data: donnees.poidsReels,
                    borderColor: "rgba(233, 69, 96, 0.35)",
                    backgroundColor: "rgba(233, 69, 96, 0.05)",
                    borderWidth: 1,
                    pointBackgroundColor: "rgba(233, 69, 96, 0.4)",
                    pointRadius: 2,
                    fill: true,
                    tension: 0.3
                },
                // La moyenne 7j est le SIGNAL : c'est elle qu'on lit.
                {
                    label: t("graphiques.moyenne7j"),
                    data: donnees.moyennes7j,
                    borderColor: "#e94560",
                    borderWidth: 3,
                    pointRadius: 0,
                    pointHoverRadius: 4,
                    fill: false,
                    tension: 0.25
                },
                {
                    label: t("graphiques.poidsObjectif"),
                    data: donnees.poidsObjectifs,
                    borderColor: "#2ecc71",
                    borderWidth: 2,
                    borderDash: [8, 4],
                    pointBackgroundColor: "#2ecc71",
                    pointRadius: 0,
                    pointHoverRadius: 3,
                    fill: false,
                    tension: 0.3
                }
            ]
        },
        options: {
            ...optionsCommunes,
            scales: {
                ...optionsCommunes.scales,
                y: { ...optionsCommunes.scales.y, title: { display: true, text: t("graphiques.axePoids"), color: "#888" } }
            }
        }
    });

    // ===== GRAPHIQUE TOUR DE TAILLE =====
    // Mesuré une fois par semaine seulement → beaucoup de trous.
    // spanGaps relie les points malgré les jours manquants.
    const carteTaille = document.querySelector("#carte-taille");
    const mesuresTaille = [...entresSuivi]
        .filter(function(e) { return e.tourTaille != null; })
        .sort(function(a, b) { return a.date < b.date ? -1 : 1; });

    if (carteTaille) {
        if (mesuresTaille.length < 2) {
            // Moins de 2 mesures : rien à tracer, on affiche une invitation
            carteTaille.style.display = "block";
            const zone = carteTaille.querySelector(".graphique-wrapper");
            const msg = carteTaille.querySelector(".taille-invite");
            if (zone) zone.style.display = "none";
            if (msg) msg.style.display = "block";
            if (graphiqueTaille) { graphiqueTaille.destroy(); graphiqueTaille = null; }
        } else {
            carteTaille.style.display = "block";
            const zone = carteTaille.querySelector(".graphique-wrapper");
            const msg = carteTaille.querySelector(".taille-invite");
            if (zone) zone.style.display = "block";
            if (msg) msg.style.display = "none";

            if (graphiqueTaille) graphiqueTaille.destroy();
            const ctxTaille = document.querySelector("#graphique-taille").getContext("2d");
            graphiqueTaille = new Chart(ctxTaille, {
                type: "line",
                data: {
                    labels: mesuresTaille.map(function(e) { return formaterDate(e.date); }),
                    datasets: [{
                        label: t("graphiques.tourTaille"),
                        data: mesuresTaille.map(function(e) { return e.tourTaille; }),
                        borderColor: "#f0a020",
                        backgroundColor: "rgba(240, 160, 32, 0.12)",
                        borderWidth: 3,
                        pointBackgroundColor: "#f0a020",
                        pointRadius: 4,
                        fill: true,
                        tension: 0.25,
                        spanGaps: true
                    }]
                },
                options: {
                    ...optionsCommunes,
                    scales: {
                        ...optionsCommunes.scales,
                        y: { ...optionsCommunes.scales.y, title: { display: true, text: t("graphiques.axeTaille"), color: "#888" } }
                    }
                }
            });
        }
    }

    const ctxKcal = document.querySelector("#graphique-kcal").getContext("2d");
    graphiqueKcal = new Chart(ctxKcal, {
        type: "bar",
        data: {
            labels: donnees.labels,
            datasets: [
                {
                    label: t("graphiques.kcalIngerees"),
                    data: donnees.kcalIngerees,
                    backgroundColor: "rgba(233, 69, 96, 0.6)",
                    borderColor: "#e94560",
                    borderWidth: 1,
                    borderRadius: 4
                },
                {
                    label: t("graphiques.kcalObjectif"),
                    data: donnees.kcalObjectifs,
                    type: "line",
                    borderColor: "#2ecc71",
                    borderWidth: 2,
                    borderDash: [8, 4],
                    pointBackgroundColor: "#2ecc71",
                    pointRadius: 3,
                    fill: false
                }
            ]
        },
        options: {
            ...optionsCommunes,
            scales: {
                ...optionsCommunes.scales,
                y: { ...optionsCommunes.scales.y, title: { display: true, text: t("graphiques.axeCalories"), color: "#888" } }
            }
        }
    });
}

