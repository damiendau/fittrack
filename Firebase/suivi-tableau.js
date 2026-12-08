// ===== SECTION SUIVI =====

// ===== ÉVALUATION D'EXPRESSIONS MATHÉMATIQUES =====
// Permet de taper "300+250+180" dans le champ kcal
// et d'obtenir 730 automatiquement.
// On n'utilise PAS eval() (dangereux), on parse nous-mêmes.
function evaluerExpression(texte) {
    // Nettoyer : garder uniquement chiffres, +, -, *, /, points, espaces
    const propre = texte.replace(/[^0-9+\-*/.() ]/g, '').trim();
    if (!propre) return null;

    try {
        // Vérifier que c'est bien une expression mathématique valide
        // (pas de lettres, pas de trucs bizarres)
        if (/^[0-9+\-*/.() ]+$/.test(propre)) {
            // Utiliser Function() au lieu de eval() — légèrement plus sûr
            // car ça crée un scope isolé
            const resultat = new Function('return (' + propre + ')')();
            if (typeof resultat === 'number' && !isNaN(resultat) && isFinite(resultat)) {
                return Math.round(resultat);
            }
        }
    } catch (e) {
        // Expression invalide, on retourne null
    }
    return null;
}

// Appliquer l'évaluation quand on quitte le champ kcal
document.querySelector("#suivi-kcal").addEventListener("blur", function() {
    if (this.value && isNaN(this.value)) {
        const resultat = evaluerExpression(this.value);
        if (resultat !== null) {
            this.value = resultat;
        }
    }
});

let moisAffiche = new Date().getMonth();
let anneeAffichee = new Date().getFullYear();

// Fonction pour obtenir les noms des mois dans la langue active
// (au lieu du tableau en dur, on passe par le dictionnaire de traductions)
function getNomsMois() {
    return [
        t("mois.0"), t("mois.1"), t("mois.2"), t("mois.3"),
        t("mois.4"), t("mois.5"), t("mois.6"), t("mois.7"),
        t("mois.8"), t("mois.9"), t("mois.10"), t("mois.11")
    ];
}

const suiviDate = document.querySelector("#suivi-date");
const aujourdhuiISO = new Date().toISOString().split("T")[0];
suiviDate.value = aujourdhuiISO;

const btnPrecedent = document.querySelector("#mois-precedent");
const btnSuivant = document.querySelector("#mois-suivant");
const titreMois = document.querySelector("#mois-titre");
const tableauContainer = document.querySelector(".tableau-container");

// Poids objectif à une date donnée.
// Délègue maintenant à phases.js, qui interpole À L'INTÉRIEUR de la phase
// concernée au lieu d'interpoler globalement depuis la première entrée
// de suivi (ce qui n'avait plus de sens avec un plan par blocs).
function calculerPoidsObjectifADate(dateEntree) {
    const viaPhases = poidsObjectifPourDate(dateEntree);
    if (viaPhases !== null && viaPhases !== undefined) return viaPhases;

    // Repli : ancien comportement, si aucun historique n'est disponible
    const poidsDepart = parseFloat(document.querySelector("#poids").value);
    const poidsCible = parseFloat(document.querySelector("#poids-cible").value);
    const dateCibleInput = document.querySelector("#date-cible").value;
    if (!poidsDepart || !poidsCible || !dateCibleInput) return null;

    const joursTotal = joursEntre(entresSuivi.length ? [...entresSuivi].map(function(e) { return e.date; }).sort()[0] : isoAujourdhui(), dateCibleInput);
    if (joursTotal <= 0) return poidsCible;
    const joursEcoules = joursEntre(entresSuivi.length ? [...entresSuivi].map(function(e) { return e.date; }).sort()[0] : isoAujourdhui(), dateEntree);
    const progression = Math.min(Math.max(joursEcoules / joursTotal, 0), 1);
    return poidsDepart + (poidsCible - poidsDepart) * progression;
}

function calculerIMG(poids) {
    const taille = parseInt(document.querySelector("#taille").value);
    const age = parseInt(document.querySelector("#age").value);
    const genre = document.querySelector('input[name="genre"]:checked');

    if (!taille || !age || !genre) return null;

    const tailleM = taille / 100;
    const imc = poids / (tailleM * tailleM);

    if (genre.value === "homme") {
        return (1.20 * imc) + (0.23 * age) - 16.2;
    } else {
        return (1.20 * imc) + (0.23 * age) - 5.4;
    }
}

// ⚠️ ANCIENNE FONCTION — NE PLUS UTILISER POUR L'HISTORIQUE.
//
// Elle lisait l'objectif kcal en scrapant le DOM (#resultats-objectif).
// Comme le DOM ne contient que l'objectif COURANT, toute ligne passée
// sans kcalObj figé affichait l'objectif du jour → l'historique était
// réécrit rétroactivement dès qu'on changeait d'objectif.
//
// Remplacée par getObjectifPourDate(date) dans phases.js.
// On la garde uniquement comme repli pour le jour courant.
function getKcalObjectif() {
    const obj = getObjectifCourant();
    if (obj && obj.kcal != null) return obj.kcal;

    const resultatsObjectif = document.querySelector("#resultats-objectif");
    if (!resultatsObjectif) return null;
    const valeurs = resultatsObjectif.querySelectorAll(".valeur");
    for (let i = 0; i < valeurs.length; i++) {
        if (valeurs[i].textContent.includes("kcal/j")) {
            return parseInt(valeurs[i].textContent);
        }
    }
    return null;
}

// Objectif kcal applicable à UNE DATE précise.
// Priorité : valeur figée dans l'entrée > historique daté.
function kcalObjectifPourEntree(entree) {
    if (entree.kcalObj != null) return entree.kcalObj;
    const obj = getObjectifPourDate(entree.date);
    return obj && obj.kcal != null ? obj.kcal : null;
}

function formaterDate(dateStr) {
    const date = new Date(dateStr);
    const jour = String(date.getDate()).padStart(2, '0');
    const mois = String(date.getMonth() + 1).padStart(2, '0');
    const annee = date.getFullYear();
    return `${jour}/${mois}/${annee}`;
}

function mettreAJourNavigation() {
    titreMois.textContent = getNomsMois()[moisAffiche] + " " + anneeAffichee;

    const maintenant = new Date();
    const estMoisCourant = moisAffiche === maintenant.getMonth() && anneeAffichee === maintenant.getFullYear();

    const entreeApres = entresSuivi.find(function(e) {
        const d = new Date(e.date);
        return (d.getFullYear() > anneeAffichee) ||
               (d.getFullYear() === anneeAffichee && d.getMonth() > moisAffiche);
    });

    btnSuivant.disabled = !entreeApres;

    const entreeAvant = entresSuivi.find(function(e) {
        const d = new Date(e.date);
        return (d.getFullYear() < anneeAffichee) ||
               (d.getFullYear() === anneeAffichee && d.getMonth() < moisAffiche);
    });

    btnPrecedent.disabled = !entreeAvant;
}

function rafraichirTableau() {
    const tbody = document.querySelector("#tableau-suivi-body");
    const messageVide = document.querySelector("#suivi-vide");

    // Le tableau de bord ne dépend pas du mois affiché : on le rafraîchit
    // systématiquement, y compris quand le mois courant est vide.
    rafraichirTableauDeBord();

    const duMois = function(date) {
        const d = new Date(date);
        return d.getMonth() === moisAffiche && d.getFullYear() === anneeAffichee;
    };
    const entreesDuMois = entresSuivi.filter(function(e) { return duMois(e.date); });

    // Jours sans pesée mais avec des repas envoyés depuis Claude : ils
    // apparaissent quand même (ligne "en attente"), sinon on croirait
    // que l'envoi n'a rien donné.
    if (typeof repasEnAttente !== "undefined") {
        Object.keys(repasEnAttente).forEach(function(date) {
            if (!duMois(date) || !repasEnAttente[date].length) return;
            if (entresSuivi.some(function(e) { return e.date === date; })) return;
            entreesDuMois.push({ date: date, enAttenteSeule: true });
        });
    }

    if (entreesDuMois.length === 0) {
        messageVide.style.display = "block";
        tbody.innerHTML = "";
        mettreAJourNavigation();
        return;
    }

    messageVide.style.display = "none";

    entreesDuMois.sort(function(a, b) {
        return new Date(a.date) - new Date(b.date);
    });

    tbody.innerHTML = "";

    entreesDuMois.forEach(function(entree) {
            const tr = document.createElement("tr");

            if (entree.enAttenteSeule) {
                const tot = totauxDuJour(entree.date);
                const objA = getObjectifPourDate(entree.date);
                const kObj = objA && objA.kcal != null ? objA.kcal : null;
                tr.classList.add("ligne-attente");
                tr.innerHTML = `
                    <td>${formaterDate(entree.date)} <button type="button" class="btn-repas-jour" data-date="${entree.date}" title="${t("repas.titre")}" aria-label="${t("repas.titre")}">🍽</button></td>
                    <td colspan="9" class="ligne-attente-texte">${t("repas.ligneAttente")}</td>
                    <td>${tot.kcal} kcal</td>
                    <td>${kObj ? kObj + " kcal" : "-"}</td>
                    <td>-</td>`;
                tbody.appendChild(tr);
                return;
            }

            // Utiliser les valeurs sauvegardées avec l'entrée (figées au moment de la saisie),
            // ou les valeurs actuelles pour les anciennes entrées (rétrocompatibilité)
            const poidsObjectif = (entree.poidsObj !== undefined) ? entree.poidsObj : calculerPoidsObjectifADate(entree.date);
            const diffPoids = poidsObjectif ? entree.poids - poidsObjectif : null;
            const img = calculerIMG(entree.poids);

            // Résolution par l'historique daté (plus de scraping du DOM)
            const kcalObjectif = kcalObjectifPourEntree(entree);
            const diffKcal = (entree.kcal && kcalObjectif) ? entree.kcal - kcalObjectif : null;

            // Moyenne glissante 7 jours + tendance hebdo
            const moy7 = calculerMoyenne7j(entree.date, entresSuivi);
            const tendance = calculerTendanceHebdo(entree.date, entresSuivi);

            // Poids objectif final : celui de la PHASE de cette date.
            // (Avant : le champ #poids-cible du formulaire Objectif, qui ne
            // reflétait qu'un objectif global unique.)
            const objDeLaDate = getObjectifPourDate(entree.date);
            const poidsCible = (entree.poidsCible !== undefined && entree.poidsCible !== null)
                ? entree.poidsCible
                : (objDeLaDate && objDeLaDate.poidsCible != null
                    ? objDeLaDate.poidsCible
                    : parseFloat(document.querySelector("#poids-cible").value));
            const diffFinal = poidsCible ? entree.poids - poidsCible : null;

            // Type de phase de CETTE date — et non le bouton radio du
            // formulaire Objectif. Ce formulaire n'est plus utilisé : lire son
            // radio rendait la coloration dépendante d'un champ non coché
            // (donc tout en gris), et fausse dès qu'une ligne appartient à une
            // phase d'un autre type que celle sélectionnée.
            const typePhaseDate = objDeLaDate ? objDeLaDate.type : null;

            const colorer = function(diff, seuilMaintien) {
                if (diff === null || !typePhaseDate) return "diff-neutre";
                if (typePhaseDate === "maintien") {
                    return Math.abs(diff) < seuilMaintien ? "diff-positive" : "diff-negative";
                }
                if (typePhaseDate === "seche") {
                    return diff < 0 ? "diff-positive" : diff > 0 ? "diff-negative" : "diff-neutre";
                }
                // prise de masse
                return diff > 0 ? "diff-positive" : diff < 0 ? "diff-negative" : "diff-neutre";
            };

            const classeDiffPoids = colorer(diffPoids, 0.3);
            const classeDiffFinal = colorer(diffFinal, 0.3);

            let classeDiffKcal = "diff-neutre";
            if (diffKcal !== null) {
                classeDiffKcal = Math.abs(diffKcal) < 100 ? "diff-positive" : diffKcal > 0 ? "diff-negative" : "diff-positive";
            }

            // Couleur de la tendance : on la juge par rapport au TYPE de la phase.
            // En prise de masse, +0,10 à +0,20 kg/sem = bon. En sèche, -0,20 à -0,35 = bon.
            let classeTendance = "diff-neutre";
            if (tendance !== null) {
                const objDate = getObjectifPourDate(entree.date);
                const typePhase = objDate ? objDate.type : null;
                if (typePhase === "prise-de-masse") {
                    classeTendance = (tendance >= 0.05 && tendance <= 0.25) ? "diff-positive"
                                   : (tendance > 0.25) ? "diff-negative" : "diff-neutre";
                } else if (typePhase === "seche") {
                    classeTendance = (tendance <= -0.15 && tendance >= -0.40) ? "diff-positive"
                                   : (tendance > 0) ? "diff-negative" : "diff-neutre";
                } else if (typePhase === "maintien") {
                    classeTendance = Math.abs(tendance) <= 0.15 ? "diff-positive" : "diff-negative";
                }
            }

            const taille = (entree.tourTaille != null) ? entree.tourTaille : null;

            tr.innerHTML = `
                <td>${formaterDate(entree.date)}${(entree.repas && entree.repas.length) || (typeof repasEnAttente !== "undefined" && repasEnAttente[entree.date])
                    ? ` <button type="button" class="btn-repas-jour" data-date="${entree.date}" title="${t("repas.titre")}" aria-label="${t("repas.titre")}">🍽</button>` : ""}</td>
                <td class="cellule-editable" data-champ="poids" data-date="${entree.date}">${entree.poids} kg</td>
                <td class="col-moy7">${moy7 ? moy7.valeur.toFixed(2) + " kg" : "-"}<span class="moy7-n">${moy7 && moy7.n < 7 ? " (" + moy7.n + "j)" : ""}</span></td>
                <td class="${classeTendance}">${tendance !== null ? (tendance > 0 ? "+" : "") + tendance.toFixed(2) : "-"}</td>
                <td>${poidsObjectif ? poidsObjectif.toFixed(1) + " kg" : "-"}</td>
                <td class="${classeDiffPoids}">${diffPoids !== null ? (diffPoids > 0 ? "+" : "") + diffPoids.toFixed(1) + " kg" : "-"}</td>
                <td>${poidsCible ? poidsCible + " kg" : "-"}</td>
                <td class="${classeDiffFinal}">${diffFinal !== null ? (diffFinal > 0 ? "+" : "") + diffFinal.toFixed(1) + " kg" : "-"}</td>
                <td class="cellule-editable" data-champ="tourTaille" data-date="${entree.date}">${taille !== null ? taille + " cm" : "-"}</td>
                <td>${img !== null ? img.toFixed(1) + "%" : "-"}</td>
                <td class="cellule-editable" data-champ="kcal" data-date="${entree.date}">${entree.kcal ? entree.kcal + " kcal" : "-"}</td>
                <td>${kcalObjectif ? kcalObjectif + " kcal" : "-"}</td>
                <td class="${classeDiffKcal}">${diffKcal !== null ? (diffKcal > 0 ? "+" : "") + diffKcal + " kcal" : "-"}</td>
            `;

            tbody.appendChild(tr);
        });

    mettreAJourNavigation();
}

// ===== ÉDITION INLINE DU TABLEAU =====
// Quand on clique sur une cellule "poids" ou "kcal", elle devient
// un champ de saisie. On valide avec Entrée ou en cliquant ailleurs.
document.querySelector("#tableau-suivi-body").addEventListener("click", function(e) {
    const cellule = e.target.closest(".cellule-editable");
    if (!cellule) return;

    // Éviter de créer un 2e input si on reclique
    if (cellule.querySelector("input")) return;

    const champ = cellule.getAttribute("data-champ");   // "poids", "kcal" ou "tourTaille"
    const date = cellule.getAttribute("data-date");

    // Trouver l'entrée correspondante dans le suivi
    const entree = entresSuivi.find(function(e) { return e.date === date; });
    if (!entree) return;

    // Valeur actuelle (sans le " kg", " cm" ou " kcal")
    let valeurActuelle;
    if (champ === "poids") valeurActuelle = entree.poids;
    else if (champ === "tourTaille") valeurActuelle = (entree.tourTaille != null ? entree.tourTaille : "");
    else valeurActuelle = (entree.kcal || "");

    // Créer un input qui remplace le contenu de la cellule
    const input = document.createElement("input");
    input.type = (champ === "kcal") ? "text" : "number";  // text pour kcal → permet les calculs
    input.value = valeurActuelle;
    input.className = "input-inline";
    if (champ === "poids") {
        input.step = "0.01";
        input.min = "30";
        input.max = "300";
    } else if (champ === "tourTaille") {
        input.step = "0.1";
        input.min = "40";
        input.max = "150";
    }

    cellule.textContent = "";
    cellule.appendChild(input);
    input.focus();
    input.select();

    // Fonction de sauvegarde (appelée par Entrée ou blur)
    function sauvegarder() {
        let nouvelleValeur;

        if (champ === "poids") {
            nouvelleValeur = parseFloat(input.value);
            if (isNaN(nouvelleValeur) || nouvelleValeur < 30 || nouvelleValeur > 300) {
                // Valeur invalide → annuler
                rafraichirTableau();
                return;
            }
            entree.poids = nouvelleValeur;
        } else if (champ === "tourTaille") {
            const texteTaille = input.value.trim();
            if (!texteTaille) {
                entree.tourTaille = null;
            } else {
                nouvelleValeur = parseFloat(texteTaille);
                if (isNaN(nouvelleValeur) || nouvelleValeur < 40 || nouvelleValeur > 150) {
                    rafraichirTableau();
                    return;
                }
                entree.tourTaille = nouvelleValeur;
            }
        } else {
            // Pour les kcal, on accepte les expressions (300+250)
            const texte = input.value.trim();
            if (!texte) {
                entree.kcal = null;
            } else {
                const resultat = evaluerExpression(texte);
                nouvelleValeur = resultat !== null ? resultat : parseInt(texte);
                entree.kcal = isNaN(nouvelleValeur) ? null : nouvelleValeur;
            }
        }

        // Sauvegarder et rafraîchir
        if (champ === "poids" && typeof synchroniserPoidsProfil === "function") {
            synchroniserPoidsProfil();
        }
        if (donneesProfil) {
            donneesProfil.suivi = entresSuivi;
            sauvegarderProfilActuel();
        }
        rafraichirTableau();
        mettreAJourGraphiques();
    }

    // Entrée → sauvegarder
    input.addEventListener("keydown", function(e) {
        if (e.key === "Enter") {
            e.preventDefault();
            sauvegarder();
        } else if (e.key === "Escape") {
            rafraichirTableau();  // Annuler
        }
    });

    // Clic ailleurs → sauvegarder
    input.addEventListener("blur", sauvegarder);
});

function changerMois(direction) {
    const classeOut = direction === "precedent" ? "slide-droite" : "slide-gauche";
    const classeIn = direction === "precedent" ? "slide-gauche" : "slide-droite";

    tableauContainer.classList.add(classeOut);

    setTimeout(function() {
        if (direction === "precedent") {
            moisAffiche--;
            if (moisAffiche < 0) { moisAffiche = 11; anneeAffichee--; }
        } else {
            moisAffiche++;
            if (moisAffiche > 11) { moisAffiche = 0; anneeAffichee++; }
        }

        rafraichirTableau();
        tableauContainer.classList.remove(classeOut);
        tableauContainer.classList.add(classeIn);

        setTimeout(function() {
            tableauContainer.classList.remove(classeIn);
        }, 50);
    }, 300);
}

btnPrecedent.addEventListener("click", function() { changerMois("precedent"); });
btnSuivant.addEventListener("click", function() { changerMois("suivant"); });

mettreAJourNavigation();

// Formulaire suivi
const formSuivi = document.querySelector("#form-suivi");

formSuivi.addEventListener("submit", function(event) {
    event.preventDefault();

    const date = document.querySelector("#suivi-date").value;
    const poids = parseFloat(document.querySelector("#suivi-poids").value);

    // Évaluer une éventuelle expression dans le champ kcal (ex: "300+250+180")
    let kcalRaw = document.querySelector("#suivi-kcal").value.trim();
    if (kcalRaw && isNaN(kcalRaw)) {
        const resultat = evaluerExpression(kcalRaw);
        if (resultat !== null) {
            kcalRaw = resultat.toString();
            document.querySelector("#suivi-kcal").value = kcalRaw;
        }
    }
    const kcal = kcalRaw ? parseInt(kcalRaw) : null;

    // Tour de taille (optionnel, 1x/semaine suffit)
    const tailleRaw = document.querySelector("#suivi-tour-taille").value.trim();
    const tourTaille = tailleRaw ? parseFloat(tailleRaw) : null;

    // Figer l'objectif applicable À LA DATE DE L'ENTRÉE (et non l'objectif
    // du jour où on saisit). C'est ce qui empêche une saisie rétroactive
    // d'hériter de l'objectif courant.
    const objDuJour = getObjectifPourDate(date);
    const kcalObj = objDuJour && objDuJour.kcal != null ? objDuJour.kcal : null;
    const poidsObj = calculerPoidsObjectifADate(date);
    const poidsCibleVal = objDuJour && objDuJour.poidsCible != null
        ? objDuJour.poidsCible
        : (parseFloat(document.querySelector("#poids-cible").value) || null);

    const entreeExistante = entresSuivi.findIndex(function(e) { return e.date === date; });

    if (entreeExistante !== -1) {
        entresSuivi[entreeExistante].poids = poids;
        // Champ kcal vide = on garde le total existant (il peut contenir des
        // repas envoyés depuis Claude). Pour l'effacer : édition dans le tableau.
        if (kcal !== null) entresSuivi[entreeExistante].kcal = kcal;
        if (tourTaille !== null) entresSuivi[entreeExistante].tourTaille = tourTaille;
        // Mettre à jour les objectifs seulement s'ils n'avaient pas été enregistrés
        if (entresSuivi[entreeExistante].kcalObj == null) {
            entresSuivi[entreeExistante].kcalObj = kcalObj;
        }
        if (entresSuivi[entreeExistante].poidsObj == null) {
            entresSuivi[entreeExistante].poidsObj = poidsObj;
            entresSuivi[entreeExistante].poidsCible = poidsCibleVal;
        }
    } else {
        entresSuivi.push({
            date: date,
            poids: poids,
            kcal: kcal,
            tourTaille: tourTaille,
            kcalObj: kcalObj,
            poidsObj: poidsObj,
            poidsCible: poidsCibleVal
        });
    }

    const dateEntree = new Date(date);
    moisAffiche = dateEntree.getMonth();
    anneeAffichee = dateEntree.getFullYear();

    // Le poids du profil (base du métabolisme, de l'IMG et du TDEE) se cale
    // automatiquement sur la moyenne 7j du suivi — plus besoin d'aller le
    // mettre à jour à la main dans l'onglet Profil.
    if (typeof synchroniserPoidsProfil === "function") synchroniserPoidsProfil();

    rafraichirTableau();
    mettreAJourGraphiques();

    // Sauvegarder, puis intégrer les repas qui attendaient la pesée de ce jour
    if (donneesProfil) {
        donneesProfil.suivi = entresSuivi;
        sauvegarderProfilActuelAsync()
            .then(function() { if (typeof rafraichirRepas === "function") rafraichirRepas(); })
            .catch(function(err) { console.error("Erreur sauvegarde profil Firestore :", err); });
    }

    const dateSuivante = new Date(date);
    dateSuivante.setDate(dateSuivante.getDate() + 1);
    const annee = dateSuivante.getFullYear();
    const mois = String(dateSuivante.getMonth() + 1).padStart(2, '0');
    const jour = String(dateSuivante.getDate()).padStart(2, '0');
    document.querySelector("#suivi-date").value = `${annee}-${mois}-${jour}`;

    document.querySelector("#suivi-poids").value = "";
    document.querySelector("#suivi-kcal").value = "";
    document.querySelector("#suivi-tour-taille").value = "";
});

// Carte "aujourd'hui" : objectif seul tant que rien n'est mangé/saisi,
// puis consommé / objectif, macros comprises si des repas ont été envoyés.
function carteRepasDuJour(obj, auj, macros) {
    const tot = (typeof totauxDuJour === "function") ? totauxDuJour(auj) : { kcal: 0, nbRepas: 0 };
    if (!tot.kcal && !tot.nbRepas) {
        return `<div class="bord-carte">
                <h4>${t("bord.kcalJour")}</h4>
                <p class="bord-valeur">${obj.kcal != null ? obj.kcal + " kcal" : "-"}</p>
                <p class="bord-label">P · L · G : ${macros}</p>
            </div>`;
    }
    const sur = function(v, c) { return c ? v + "/" + c : String(v); };
    return `<div class="bord-carte bord-carte-repas" role="button" tabindex="0" data-date="${auj}">
            <h4>${t("bord.mangeAujourdhui")}</h4>
            <p class="bord-valeur">${tot.kcal}<span class="bord-sur"> / ${obj.kcal != null ? obj.kcal : "-"} kcal</span></p>
            <p class="bord-label">${tot.nbRepas ? `P ${sur(tot.prot, obj.prot)} · L ${sur(tot.lip, obj.lip)} · G ${sur(tot.gluc, obj.gluc)}` : "P · L · G : " + macros}</p>
            ${tot.nbRepas ? `<div class="bord-barres">${["prot", "lip", "gluc"].map(function(k) {
                const pct = obj[k] ? Math.min(100, Math.round(tot[k] / obj[k] * 100)) : 0;
                return `<div class="repas-barre"><i class="repas-barre-${k}${obj[k] && tot[k] > obj[k] ? " repas-barre-depasse" : ""}" style="width:${pct}%"></i></div>`;
            }).join("")}</div>` : ""}
            <p class="bord-label bord-lien">${tot.nbRepas ? tot.nbRepas + " " + t(tot.nbRepas > 1 ? "repas.nbPluriel" : "repas.nbSingulier") + " ›" : ""}</p>
        </div>`;
}

// ===== TABLEAU DE BORD (au-dessus du tableau) =====
//
// Le tableau montre l'historique ligne par ligne. Ce panneau répond à la
// seule question qui compte le matin : "je suis où, et je fais quoi
// aujourd'hui ?". Il s'appuie sur la moyenne 7j, jamais sur le poids du jour.
function rafraichirTableauDeBord() {
    const conteneur = document.querySelector("#tableau-de-bord");
    if (!conteneur) return;

    const phase = getPhaseCourante();
    const obj = getObjectifCourant();
    const auj = isoAujourdhui();

    if (!obj || entresSuivi.length === 0) {
        conteneur.innerHTML = '<p class="fieldset-info">' + t("bord.vide") + "</p>";
        return;
    }

    // Dernière pesée connue (≤ aujourd'hui)
    const passees = entresSuivi
        .filter(function(e) { return e.date <= auj && typeof e.poids === "number"; })
        .sort(function(a, b) { return a.date < b.date ? 1 : -1; });
    const derniere = passees[0];
    if (!derniere) {
        conteneur.innerHTML = '<p class="fieldset-info">' + t("bord.vide") + "</p>";
        return;
    }

    const moy7 = calculerMoyenne7j(derniere.date, entresSuivi);
    const tendance = calculerTendanceHebdo(derniere.date, entresSuivi);
    const cibleADate = poidsObjectifPourDate(derniere.date);
    const ecart = (moy7 && cibleADate != null) ? moy7.valeur - cibleADate : null;

    // ⚠️ La cible à date se lit sur la phase de la DERNIÈRE PESÉE, pas sur
    // celle d'aujourd'hui. Si la dernière pesée date d'une phase précédente
    // (retour de vacances, par exemple), juger l'écart avec le type de phase
    // du jour donnerait un verdict absurde ("en retard sur la sèche" alors
    // que la pesée appartient à une phase de maintien).
    const objPesee = getObjectifPourDate(derniere.date) || obj;

    // Verdict : la moyenne 7j est-elle sur la trajectoire de SA phase ?
    let verdict = "", classeVerdict = "bord-ok";
    if (ecart !== null) {
        if (Math.abs(ecart) <= 0.4) {
            verdict = t("bord.verdict.pile"); classeVerdict = "bord-ok";
        } else if (objPesee.type === "prise-de-masse") {
            verdict = ecart > 0 ? t("bord.verdict.tropVite") : t("bord.verdict.tropLent");
            classeVerdict = ecart > 0 ? "bord-attention" : "bord-info";
        } else if (objPesee.type === "seche") {
            verdict = ecart > 0 ? t("bord.verdict.retard") : t("bord.verdict.avance");
            classeVerdict = ecart > 0 ? "bord-attention" : "bord-info";
        } else {
            verdict = ecart > 0 ? t("bord.verdict.audessus") : t("bord.verdict.endessous");
            classeVerdict = ecart > 0 ? "bord-attention" : "bord-info";
        }
    }

    // Si la dernière pesée n'est pas d'aujourd'hui, on le signale : le
    // tableau de bord ne doit pas laisser croire qu'il est à jour.
    const peseeAncienne = derniere.date !== auj;

    // Dernier tour de taille mesuré
    const avecTaille = entresSuivi
        .filter(function(e) { return e.tourTaille != null && e.date <= auj; })
        .sort(function(a, b) { return a.date < b.date ? 1 : -1; });
    const derniereTaille = avecTaille.length ? avecTaille[0] : null;

    const langue = (langueActive === "en") ? "en" : "fr";
    const note = phase && phase.note ? phase.note[langue] : "";

    const macros = (obj.prot && obj.lip && obj.gluc)
        ? `${obj.prot} g · ${obj.lip} g · ${obj.gluc} g`
        : "-";

    conteneur.innerHTML = `
        <div class="bord-phase">
            <span class="bord-phase-label">${t("bord.phase")}</span>
            <strong>${libellePhase(obj) || "-"}</strong>
            ${obj.fin ? `<span class="bord-phase-fin">${t("bord.jusquau")} ${formaterDate(obj.fin)}</span>` : ""}
        </div>

        <div class="bord-grille">
            <div class="bord-carte bord-carte-primaire">
                <h4>${t("bord.moy7")}</h4>
                <p class="bord-valeur">${moy7 ? moy7.valeur.toFixed(2) + " kg" : "-"}</p>
                <p class="bord-label">${t("bord.poidsJour")} : ${derniere.poids} kg${peseeAncienne ? " · " + formaterDate(derniere.date) : ""}</p>
            </div>
            <div class="bord-carte">
                <h4>${t("bord.tendance")}</h4>
                <p class="bord-valeur">${tendance !== null ? (tendance > 0 ? "+" : "") + tendance.toFixed(2) + " kg" : "-"}</p>
                <p class="bord-label">${t("bord.parSemaine")}</p>
            </div>
            <div class="bord-carte">
                <h4>${t("bord.cibleADate")}</h4>
                <p class="bord-valeur">${cibleADate != null ? cibleADate.toFixed(1) + " kg" : "-"}</p>
                <p class="bord-label ${classeVerdict}">${ecart !== null ? (ecart > 0 ? "+" : "") + ecart.toFixed(2) + " kg · " + verdict : "-"}</p>
                ${peseeAncienne ? `<p class="bord-label bord-info">${t("bord.selonPesee")} ${formaterDate(derniere.date)} · ${libellePhase(objPesee)}</p>` : ""}
            </div>
            ${carteRepasDuJour(obj, auj, macros)}
            <div class="bord-carte">
                <h4>${t("bord.tourTaille")}</h4>
                <p class="bord-valeur">${derniereTaille ? derniereTaille.tourTaille + " cm" : "-"}</p>
                <p class="bord-label">${derniereTaille ? formaterDate(derniereTaille.date) : t("bord.aMesurer")}</p>
            </div>
        </div>

        ${note ? `<p class="bord-note">${note}</p>` : ""}
    `;
}

