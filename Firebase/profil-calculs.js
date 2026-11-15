// ===== GESTION DES SPORTS =====
const checkboxesSports = document.querySelectorAll('input[name="sports"]');

checkboxesSports.forEach(function(checkbox) {
    checkbox.addEventListener("change", function() {
        const sportItem = this.closest(".sport-item");

        if (this.checked) {
            sportItem.classList.add("actif");
        } else {
            sportItem.classList.remove("actif");
        }
    });
});

// ===== DONNÉES DE RÉFÉRENCE =====
const kcalParSport = {
    musculation: 400,
    course: 600,
    natation: 500,
    cyclisme: 450,
    football: 500,
    basketball: 480,
    yoga: 200,
    boxe: 600,
    crossfit: 550
};

// ===== FORMULAIRE PROFIL =====
const formProfil = document.querySelector("#form-profil");

formProfil.addEventListener("submit", function(event) {
    event.preventDefault();

    const genre = document.querySelector('input[name="genre"]:checked').value;
    const age = parseInt(document.querySelector("#age").value);
    const taille = parseInt(document.querySelector("#taille").value);
    const poids = parseFloat(document.querySelector("#poids").value);
    const formule = document.querySelector('input[name="formule"]:checked').value;

    const sportsCochés = document.querySelectorAll('input[name="sports"]:checked');
    let kcalHebdoTotal = 0;
    let detailsSports = [];
    let sportsData = [];

    sportsCochés.forEach(function(checkbox) {
        const sportItem = checkbox.closest(".sport-item");
        const sportNom = checkbox.value;
        const seances = parseInt(sportItem.querySelector(".seances-sport").value) || 0;
        const kcalInput = sportItem.querySelector(".kcal-sport").value;
        const kcal = kcalInput ? parseFloat(kcalInput) : kcalParSport[sportNom];

        kcalHebdoTotal += seances * kcal;
        detailsSports.push(t("sport.detail", t("sport." + sportNom), seances, kcal));
        sportsData.push({ nom: sportNom, seances: seances, kcal: kcalInput ? parseFloat(kcalInput) : null });
    });

    const kcalQuotidienActivite = kcalHebdoTotal / 7;

    const tailleEnMetres = taille / 100;
    const imc = poids / (tailleEnMetres * tailleEnMetres);

    let metabolisme;
    if (formule === "harris") {
        if (genre === "homme") {
            metabolisme = 88.362 + (13.397 * poids) + (4.799 * taille) - (5.677 * age);
        } else {
            metabolisme = 447.593 + (9.247 * poids) + (3.098 * taille) - (4.330 * age);
        }
    } else {
        if (genre === "homme") {
            metabolisme = (10 * poids) + (6.25 * taille) - (5 * age) + 5;
        } else {
            metabolisme = (10 * poids) + (6.25 * taille) - (5 * age) - 161;
        }
    }

    let img;
    if (genre === "homme") {
        img = (1.20 * imc) + (0.23 * age) - 16.2;
    } else {
        img = (1.20 * imc) + (0.23 * age) - 5.4;
    }

    const facteurActiviteBase = 1.2;
    const tdee = (metabolisme * facteurActiviteBase) + kcalQuotidienActivite;

    let categorieImc;
    if (imc < 18.5) categorieImc = t("imc.cat.maigreur");
    else if (imc < 25) categorieImc = t("imc.cat.normal");
    else if (imc < 30) categorieImc = t("imc.cat.surpoids");
    else if (imc < 35) categorieImc = t("imc.cat.obesiteModere");
    else if (imc < 40) categorieImc = t("imc.cat.obesiteSevere");
    else categorieImc = t("imc.cat.morbide");

    // Affichage IMC
    const imcGraphique = document.querySelector("#imc-graphique");
    imcGraphique.style.display = "block";
    document.querySelector("#imc-valeur").textContent = imc.toFixed(1);
    document.querySelector("#imc-categorie").textContent = categorieImc;

    const imcPourcentage = Math.min(Math.max(imc / 50 * 100, 0), 100);
    const marqueur = document.querySelector("#imc-marqueur");
    marqueur.style.left = imcPourcentage + "%";

    const sportsTexte = detailsSports.length > 0
        ? detailsSports.join("<br>")
        : t("resultat.aucunSport");

    const autresResultats = document.querySelector("#autres-resultats");
    autresResultats.innerHTML = `
        <div class="resultat-carte">
            <h4>${t("resultat.img")}</h4>
            <p class="resultat-valeur">${img.toFixed(1)}%</p>
        </div>
        <div class="resultat-carte">
            <h4>${t("resultat.metabolisme")} (${formule === "harris" ? "Harris-Benedict" : "Mifflin-St Jeor"})</h4>
            <p class="resultat-valeur">${metabolisme.toFixed(0)} ${t("resultat.kcalJour")}</p>
        </div>
        <div class="resultat-carte">
            <h4>${t("resultat.tdee")}</h4>
            <p class="resultat-valeur">${tdee.toFixed(0)} ${t("resultat.kcalJour")}</p>
            <p class="resultat-label">${sportsTexte}</p>
        </div>
    `;

    // Sauvegarder dans le profil
    if (donneesProfil) {
        donneesProfil.profil = {
            genre: genre,
            age: age,
            taille: taille,
            poids: poids,
            sports: sportsData,
            formule: formule
        };
        sauvegarderProfilActuel();
    }
});

