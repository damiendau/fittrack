// ===== SÉLECTEUR D'ALIMENTS =====

let alimentsChoisis = [];

const btnCalculerKcal = document.querySelector("#btn-calculer-kcal");
const panneauAliments = document.querySelector("#panneau-aliments");
const btnFermerPanneau = document.querySelector("#btn-fermer-panneau");
const rechercheInput = document.querySelector("#recherche-aliment");
const resultatsRecherche = document.querySelector("#resultats-recherche");
const listeAlimentsChoisis = document.querySelector("#liste-aliments-choisis");
const btnValiderKcal = document.querySelector("#btn-valider-kcal");

// Ouvrir/fermer le panneau
btnCalculerKcal.addEventListener("click", function() {
    panneauAliments.classList.toggle("cache");
    if (!panneauAliments.classList.contains("cache")) {
        rechercheInput.focus();
    }
});

btnFermerPanneau.addEventListener("click", function() {
    panneauAliments.classList.add("cache");
});

// Fonction de recherche avec traduction français → anglais
function rechercherAliments(terme) {
    if (terme.length < 2) return [];

    const termeMin = terme.toLowerCase().trim();

    // Traduire les mots français en anglais
    let termesRecherche = [termeMin];

    Object.keys(traductionsRecherche).forEach(function(motFr) {
        if (motFr.toLowerCase().includes(termeMin) || termeMin.includes(motFr.toLowerCase())) {
            termesRecherche.push(traductionsRecherche[motFr].toLowerCase());
        }
    });

    // Chercher dans la base — on sépare les résultats "commence par" et "contient"
    const resultatsExacts = [];
    const resultatsContient = [];

    for (let i = 0; i < baseAliments.length; i++) {
        const aliment = baseAliments[i];
        const nomMin = aliment.n.toLowerCase();
        // On découpe le nom en mots pour matcher le début de chaque mot
        const mots = nomMin.split(/[\s,()]+/);

        let matchDebut = false;
        let matchContient = false;

        for (let j = 0; j < termesRecherche.length; j++) {
            const t = termesRecherche[j];

            // Vérifier si un mot du nom COMMENCE par le terme
            for (let m = 0; m < mots.length; m++) {
                if (mots[m].startsWith(t)) {
                    matchDebut = true;
                    break;
                }
            }

            if (!matchDebut && nomMin.includes(t)) {
                matchContient = true;
            }
        }

        if (matchDebut) {
            resultatsExacts.push(aliment);
        } else if (matchContient) {
            resultatsContient.push(aliment);
        }

        if (resultatsExacts.length >= 15) break;
    }

    // Résultats exacts d'abord, puis les "contient"
    const resultats = resultatsExacts.concat(resultatsContient);
    return resultats.slice(0, 15);
}

// Événement de recherche (avec debounce)
let rechercheTimeout;
rechercheInput.addEventListener("input", function() {
    clearTimeout(rechercheTimeout);

    rechercheTimeout = setTimeout(function() {
        const terme = rechercheInput.value;
        const resultats = rechercherAliments(terme);

        if (resultats.length === 0 || terme.length < 2) {
            resultatsRecherche.style.display = "none";
            return;
        }

        resultatsRecherche.style.display = "block";
        resultatsRecherche.innerHTML = "";

        resultats.forEach(function(aliment) {
            const div = document.createElement("div");
            div.classList.add("resultat-item");

            div.innerHTML = `
                <div class="resultat-item-nom">${aliment.n}</div>
                <div class="resultat-item-details">${aliment.k} kcal · P:${aliment.p}g · G:${aliment.gl}g · L:${aliment.l}g (${t("aliments.pour100g")})</div>
                <div class="resultat-item-groupe">${aliment.g}</div>
            `;

            div.addEventListener("click", function() {
                ajouterAliment(aliment);
                rechercheInput.value = "";
                resultatsRecherche.style.display = "none";
            });

            resultatsRecherche.appendChild(div);
        });
    }, 200);  // Attendre 200ms après la dernière frappe
});

// Cacher les résultats quand on clique ailleurs
document.addEventListener("click", function(e) {
    if (!e.target.closest(".panneau-recherche")) {
        resultatsRecherche.style.display = "none";
    }
});

// Ajouter un aliment à la liste
function ajouterAliment(aliment) {
    alimentsChoisis.push({
        nom: aliment.n,
        kcal100: aliment.k,
        p100: aliment.p,
        gl100: aliment.gl,
        l100: aliment.l,
        f100: aliment.f,
        quantite: 100
    });

    rafraichirListeAliments();
}

// Rafraîchir l'affichage de la liste
function rafraichirListeAliments() {
    listeAlimentsChoisis.innerHTML = "";

    let totalKcal = 0, totalP = 0, totalGl = 0, totalL = 0;

    alimentsChoisis.forEach(function(item, index) {
        const ratio = item.quantite / 100;
        const kcal = Math.round(item.kcal100 * ratio);
        const p = (item.p100 * ratio).toFixed(1);
        const gl = (item.gl100 * ratio).toFixed(1);
        const l = (item.l100 * ratio).toFixed(1);

        totalKcal += kcal;
        totalP += item.p100 * ratio;
        totalGl += item.gl100 * ratio;
        totalL += item.l100 * ratio;

        const div = document.createElement("div");
        div.classList.add("aliment-choisi");

        div.innerHTML = `
            <div class="aliment-choisi-info">
                <div class="aliment-choisi-nom">${item.nom}</div>
                <div class="aliment-choisi-macros">P:${p}g · G:${gl}g · L:${l}g</div>
            </div>
            <div class="aliment-choisi-quantite">
                <input type="number" value="${item.quantite}" min="1" max="5000" data-index="${index}">
                <span>g</span>
            </div>
            <div class="aliment-choisi-kcal">${kcal} kcal</div>
            <button type="button" class="btn-retirer-aliment" data-index="${index}">✕</button>
        `;

        // Changer la quantité
        div.querySelector("input").addEventListener("change", function() {
            alimentsChoisis[index].quantite = parseInt(this.value) || 100;
            rafraichirListeAliments();
        });

        // Retirer l'aliment
        div.querySelector(".btn-retirer-aliment").addEventListener("click", function() {
            alimentsChoisis.splice(index, 1);
            rafraichirListeAliments();
        });

        listeAlimentsChoisis.appendChild(div);
    });

    // Mettre à jour les totaux
    document.querySelector("#total-kcal").textContent = totalKcal + " kcal";
    document.querySelector("#total-p").textContent = totalP.toFixed(1);
    document.querySelector("#total-gl").textContent = totalGl.toFixed(1);
    document.querySelector("#total-l").textContent = totalL.toFixed(1);
}

// Valider et envoyer dans le champ kcal
btnValiderKcal.addEventListener("click", function() {
    let totalKcal = 0;
    alimentsChoisis.forEach(function(item) {
        totalKcal += Math.round(item.kcal100 * item.quantite / 100);
    });

    document.querySelector("#suivi-kcal").value = totalKcal;
    panneauAliments.classList.add("cache");

    // Réinitialiser pour la prochaine fois
    alimentsChoisis = [];
    listeAlimentsChoisis.innerHTML = "";
    document.querySelector("#total-kcal").textContent = "0 kcal";
    document.querySelector("#total-p").textContent = "0";
    document.querySelector("#total-gl").textContent = "0";
    document.querySelector("#total-l").textContent = "0";
});

