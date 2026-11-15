// ===== FORMULAIRE OBJECTIF =====
const formObjectif = document.querySelector("#form-objectif");

formObjectif.addEventListener("submit", function(event) {
    event.preventDefault();

    const poidsActuel = parseFloat(document.querySelector("#poids").value);
    const taille = parseInt(document.querySelector("#taille").value);
    const age = parseInt(document.querySelector("#age").value);
    const genre = document.querySelector('input[name="genre"]:checked');
    const formule = document.querySelector('input[name="formule"]:checked');

    if (!poidsActuel || !taille || !age || !genre || !formule) {
        document.querySelector("#resultats-objectif").innerHTML = `
            <div class="objectif-alerte">
                ${t("objectif.alerte.profilManquant")}
            </div>
        `;
        return;
    }

    const typeObjectif = document.querySelector('input[name="type-objectif"]:checked').value;
    const poidsCible = parseFloat(document.querySelector("#poids-cible").value);
    const dateCible = new Date(document.querySelector("#date-cible").value);
    const aujourdhui = new Date();
    const joursRestants = Math.ceil((dateCible - aujourdhui) / (1000 * 60 * 60 * 24));

    let alerte = null;
    if (joursRestants <= 0) {
        alerte = t("objectif.alerte.dateFutur");
    } else if (typeObjectif === "prise-de-masse" && poidsCible <= poidsActuel) {
        alerte = t("objectif.alerte.prisePoidsSup") + " (" + poidsActuel + " kg).";
    } else if (typeObjectif === "seche" && poidsCible >= poidsActuel) {
        alerte = t("objectif.alerte.sechePoidsInf") + " (" + poidsActuel + " kg).";
    } else if (typeObjectif === "maintien" && Math.abs(poidsCible - poidsActuel) > 1) {
        alerte = t("objectif.alerte.maintienPoids") + " " + poidsActuel + " kg.";
    }

    if (alerte) {
        document.querySelector("#resultats-objectif").innerHTML = `
            <div class="objectif-alerte">${alerte}</div>
        `;
        return;
    }

    const diffPoids = Math.abs(poidsCible - poidsActuel);
    const semaines = joursRestants / 7;
    const kgParSemaine = diffPoids / semaines;
    let avertissementRealisme = null;

    // Le rythme n'est pertinent que pour prise de masse / sèche
    if (typeObjectif !== "maintien" && kgParSemaine > 1) {
        avertissementRealisme = t("objectif.alerte.rythme", kgParSemaine.toFixed(1));
    }

    let metabolisme;
    const formuleVal = formule.value;
    const genreVal = genre.value;

    if (formuleVal === "harris") {
        if (genreVal === "homme") {
            metabolisme = 88.362 + (13.397 * poidsActuel) + (4.799 * taille) - (5.677 * age);
        } else {
            metabolisme = 447.593 + (9.247 * poidsActuel) + (3.098 * taille) - (4.330 * age);
        }
    } else {
        if (genreVal === "homme") {
            metabolisme = (10 * poidsActuel) + (6.25 * taille) - (5 * age) + 5;
        } else {
            metabolisme = (10 * poidsActuel) + (6.25 * taille) - (5 * age) - 161;
        }
    }

    const sportsCochés = document.querySelectorAll('input[name="sports"]:checked');
    let kcalHebdoTotal = 0;
    sportsCochés.forEach(function(checkbox) {
        const sportItem = checkbox.closest(".sport-item");
        const sportNom = checkbox.value;
        const seances = parseInt(sportItem.querySelector(".seances-sport").value) || 0;
        const kcalInput = sportItem.querySelector(".kcal-sport").value;
        const kcal = kcalInput ? parseFloat(kcalInput) : kcalParSport[sportNom];
        kcalHebdoTotal += seances * kcal;
    });

    const tdee = (metabolisme * 1.2) + (kcalHebdoTotal / 7);
    const kcalTotalNecessaire = diffPoids * 7700;
    const ajustementQuotidien = typeObjectif === "maintien" ? 0 : kcalTotalNecessaire / joursRestants;

    let kcalRecommandees;
    if (typeObjectif === "prise-de-masse") {
        kcalRecommandees = tdee + ajustementQuotidien;
    } else if (typeObjectif === "seche") {
        kcalRecommandees = tdee - ajustementQuotidien;
    } else {
        // Maintien : on mange exactement ce qu'on dépense
        kcalRecommandees = tdee;
    }

    const kcalMinimum = 1200;
    let alerteKcal = null;
    if (kcalRecommandees < kcalMinimum) {
        alerteKcal = t("objectif.alerte.kcalBas", Math.round(kcalRecommandees), kcalMinimum);
        kcalRecommandees = kcalMinimum;
    }

    const optionsDate = { day: 'numeric', month: 'long', year: 'numeric' };
    const dateCibleTexte = dateCible.toLocaleDateString(langueActive === 'fr' ? 'fr-FR' : 'en-GB', optionsDate);

    // Texte du type d'objectif
    let typeTexte;
    if (typeObjectif === "prise-de-masse") typeTexte = t("objectif.priseDeMasse");
    else if (typeObjectif === "seche") typeTexte = t("objectif.seche");
    else typeTexte = t("objectif.maintien");

    // Ligne surplus/déficit (pas pertinente en maintien)
    let ligneAjustement;
    if (typeObjectif === "maintien") {
        ligneAjustement = "TDEE = " + tdee.toFixed(0) + " kcal";
    } else {
        const surplusOuDeficit = typeObjectif === "prise-de-masse" ? t("objectif.resultat.surplus") : t("objectif.resultat.deficit");
        ligneAjustement = "TDEE : " + tdee.toFixed(0) + " kcal | " + surplusOuDeficit + " : " + Math.round(ajustementQuotidien) + " kcal";
    }

    // Signe pour la diff de poids
    let signeDiff;
    if (typeObjectif === "seche") signeDiff = "-";
    else if (typeObjectif === "prise-de-masse") signeDiff = "+";
    else signeDiff = "±";

    const resultatsDiv = document.querySelector("#resultats-objectif");
    resultatsDiv.innerHTML = `
        <div class="objectif-resume">
            <div class="objectif-carte">
                <div>
                    <h4>${t("objectif.resultat.objectif")}</h4>
                    <p>${typeTexte}</p>
                </div>
                <div class="valeur">${poidsCible} kg</div>
            </div>
            <div class="objectif-carte">
                <div>
                    <h4>${t("objectif.resultat.echeance")}</h4>
                    <p>${dateCibleTexte}</p>
                </div>
                <div class="valeur">${joursRestants} ${t("objectif.resultat.jours")}</div>
            </div>
            <div class="objectif-carte">
                <div>
                    <h4>${t("objectif.resultat.diffPoids")}</h4>
                    <p>${kgParSemaine.toFixed(2)} ${t("objectif.resultat.kgSemaine")}</p>
                </div>
                <div class="valeur">${signeDiff}${diffPoids.toFixed(1)} kg</div>
            </div>
            <div class="objectif-carte">
                <div>
                    <h4>${t("objectif.resultat.apportKcal")}</h4>
                    <p>${ligneAjustement}</p>
                </div>
                <div class="valeur">${Math.round(kcalRecommandees)} kcal/j</div>
            </div>
        </div>
        ${avertissementRealisme ? `<div class="objectif-alerte">${avertissementRealisme}</div>` : ""}
        ${alerteKcal ? `<div class="objectif-alerte">${alerteKcal}</div>` : ""}
        ${!avertissementRealisme && !alerteKcal ? `<div class="objectif-ok">${t("objectif.resultat.ok")}</div>` : ""}
    `;

    // Sauvegarder l'objectif
    if (donneesProfil) {
        donneesProfil.objectif = {
            type: typeObjectif,
            poidsCible: poidsCible,
            dateCible: document.querySelector("#date-cible").value
        };

        // IMPORTANT — correctif de l'historique.
        // On n'écrase plus un objectif global unique : on ajoute un
        // enregistrement DATÉ D'AUJOURD'HUI dans l'historique. Les jours
        // passés continuent de pointer vers l'objectif qui était en vigueur
        // à leur date. Modifier son objectif n'affecte donc que le futur.
        //
        // Le drapeau `objectifSilencieux` évite de créer un enregistrement
        // quand le formulaire est resoumis automatiquement par chargerProfil().
        // ⚠️ GARDE-FOU AJOUTÉ LE 04/10/2026
        // Si une phase du plan couvre aujourd'hui, on NE crée PAS d'objectif
        // manuel : il écraserait la cible de la phase jusqu'à la prochaine
        // bascule. C'est exactement ce qui s'était produit pendant la
        // mini-sèche de septembre — 9 objectifs manuels successifs ont fait
        // osciller la cible affichée entre 1293 et 1974 kcal alors que la
        // phase disait 1850 tous les jours.
        // Le formulaire reste utile comme CALCULATEUR : il affiche son
        // résultat, il ne pilote simplement plus rien.
        const phaseDuPlan = (typeof getPhaseCourante === "function") ? getPhaseCourante() : null;

        if (phaseDuPlan) {
            const resultats = document.querySelector("#resultats-objectif");
            if (resultats) {
                const info = document.createElement("div");
                info.className = "objectif-ok objectif-plan-actif";
                info.innerHTML = t("objectif.planActif",
                    (typeof libellePhase === "function" ? libellePhase(phaseDuPlan) : ""),
                    phaseDuPlan.kcal);
                resultats.appendChild(info);
            }
        } else if (typeof objectifSilencieux === "undefined" || !objectifSilencieux) {
            enregistrerObjectifManuel({
                type: typeObjectif,
                kcal: kcalRecommandees,
                poidsDebut: poidsActuel,
                poidsCible: poidsCible,
                dateCible: document.querySelector("#date-cible").value,
                libelle: typeTexte + " → " + poidsCible + " kg"
            });
        }

        sauvegarderProfilActuel();
        if (typeof rafraichirTableau === "function") rafraichirTableau();
    }
});

