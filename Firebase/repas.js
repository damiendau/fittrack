// ===== REPAS & MACROS =====
//
// Les repas arrivent depuis Claude (connecteur MCP, voir connecteur-mcp/)
// dans une boîte Firestore à part : repasEnAttente/{date}. Ce fichier :
//   1. les intègre au suivi quand une entrée existe pour la date
//      (l'entrée garde `kcal` = total du jour, plus une liste `repas`) ;
//   2. garde en mémoire ceux d'un jour sans pesée (ils attendent la pesée) ;
//   3. fournit les totaux de macros du jour et la fenêtre de détail.
//
// Une entrée de suivi peut donc porter :
//   repas: [ { id, libelle, kcal, prot, lip, gluc, source, ajouteLe } ]
// `kcal` reste la valeur affichée partout (tableau, graphiques) : il inclut
// les repas intégrés ET ce qui a été tapé à la main.

let repasEnAttente = {};          // { date: [repas…] } — jours sans entrée de suivi
let integrationEnCours = false;
let integrationARefaire = false; // un repas est arrivé pendant une intégration

// ----- Fusion (fonction pure, utilisée DANS la transaction Firestore) -----
// suivi : tableau d'entrées côté serveur ; boites : [{ date, repas }]
// Renvoie { suivi, restes: { date: repasRestants }, modifie, nbIntegres }
function fusionnerRepasDansSuivi(suivi, boites) {
    const copie = suivi.map(function(e) { return Object.assign({}, e); });
    const restes = {};
    let modifie = false, nbIntegres = 0;

    boites.forEach(function(b) {
        if (!b.repas.length) return;
        const entree = copie.find(function(e) { return e.date === b.date; });
        if (!entree) { restes[b.date] = b.repas; return; }   // pas de pesée : on attend

        const deja = new Set((entree.repas || []).map(function(r) { return r.id; }));
        const nouveaux = b.repas.filter(function(r) { return r && r.id && !deja.has(r.id); });
        entree.repas = (entree.repas || []).concat(nouveaux);
        nouveaux.forEach(function(r) { entree.kcal = (entree.kcal || 0) + (Number(r.kcal) || 0); });
        nbIntegres += nouveaux.length;
        restes[b.date] = [];
        modifie = true;   // même si tout était en double : on vide la boîte
    });

    return { suivi: copie, restes: restes, modifie: modifie, nbIntegres: nbIntegres };
}

// ----- Synchronisation avec la boîte Firestore -----
async function rafraichirRepas() {
    if (!profilActuel) return;
    if (integrationEnCours) { integrationARefaire = true; return; }
    if (typeof lireRepasEnAttenteFirestore !== "function") return;
    integrationEnCours = true;
    try {
        // D'abord le profil : la pesée du jour a pu être saisie ailleurs
        await actualiserProfilFirestore(profilActuel, donneesProfil);
        const boites = await lireRepasEnAttenteFirestore(profilActuel);
        const dates = Object.keys(boites);
        const aIntegrer = dates.filter(function(d) {
            return entresSuivi.some(function(e) { return e.date === d; });
        });

        // Le résultat est recopié dans donneesProfil par integrerRepasFirestore
        if (aIntegrer.length) await integrerRepasFirestore(profilActuel, aIntegrer, fusionnerRepasDansSuivi);

        repasEnAttente = {};
        dates.forEach(function(d) {
            if (aIntegrer.indexOf(d) === -1) repasEnAttente[d] = boites[d];
        });

        // Ne pas redessiner sous une cellule en cours d'édition
        if (!document.querySelector(".input-inline")) rafraichirTableau();
        mettreAJourGraphiques();
    } catch (err) {
        console.error("[FitTrack] Repas du connecteur non intégrés :", err);
    } finally {
        integrationEnCours = false;
        if (integrationARefaire) { integrationARefaire = false; rafraichirRepas(); }
    }
}

// Revenir sur l'onglet (ex. après avoir ajouté un repas depuis Claude sur
// le téléphone) ou retrouver le réseau relit le profil et la boîte.
document.addEventListener("visibilitychange", function() {
    if (document.visibilityState === "visible") rafraichirRepas();
});
window.addEventListener("online", function() { rafraichirRepas(); });

// ----- Totaux -----
function repasDuJour(date) {
    const entree = entresSuivi.find(function(e) { return e.date === date; });
    return {
        entree: entree || null,
        integres: (entree && entree.repas) || [],
        attente: repasEnAttente[date] || []
    };
}

// { kcal, prot, lip, gluc, nbRepas } — kcal = total de l'entrée + attente
function totauxDuJour(date) {
    const j = repasDuJour(date);
    const tous = j.integres.concat(j.attente);
    const somme = function(cle) {
        return Math.round(tous.reduce(function(s, r) { return s + (Number(r[cle]) || 0); }, 0));
    };
    const kcalAttente = j.attente.reduce(function(s, r) { return s + (Number(r.kcal) || 0); }, 0);
    return {
        kcal: (j.entree && j.entree.kcal ? j.entree.kcal : 0) + Math.round(kcalAttente),
        prot: somme("prot"), lip: somme("lip"), gluc: somme("gluc"),
        nbRepas: tous.length
    };
}

function echapperHtml(texte) {
    return String(texte == null ? "" : texte).replace(/[&<>"']/g, function(c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
}

// Barres colorées consommé / objectif (kcal + P/L/G), comme l'artifact.
// Au-delà de l'objectif la barre reste pleine et passe en hachures.
function barresMacros(tot, obj) {
    const lignes = [
        { cle: "kcal", libelle: "kcal", unite: "", v: tot.kcal, c: obj.kcal },
        { cle: "prot", libelle: t("repas.prot"), unite: " g", v: tot.prot, c: obj.prot },
        { cle: "lip",  libelle: t("repas.lip"),  unite: " g", v: tot.lip,  c: obj.lip },
        { cle: "gluc", libelle: t("repas.gluc"), unite: " g", v: tot.gluc, c: obj.gluc }
    ];
    return lignes.map(function(l) {
        const pct = l.c ? Math.min(100, Math.round(l.v / l.c * 100)) : 0;
        const depasse = l.c && l.v > l.c;
        return `<div class="repas-barre-bloc">
            <div class="repas-barre-etiquette"><span>${l.libelle}</span>
                <span><strong>${l.v}</strong>${l.c ? " / " + l.c : ""}${l.unite}</span></div>
            <div class="repas-barre"><i class="repas-barre-${l.cle}${depasse ? " repas-barre-depasse" : ""}" style="width:${pct}%"></i></div>
        </div>`;
    }).join("");
}

// ----- Fenêtre de détail d'un jour -----
function ouvrirRepasDuJour(date) {
    const j = repasDuJour(date);
    const tot = totauxDuJour(date);
    const obj = getObjectifPourDate(date) || {};

    const ligne = function(r, enAttente) {
        const macros = (r.prot != null || r.lip != null || r.gluc != null)
            ? `P ${Math.round(r.prot || 0)} · L ${Math.round(r.lip || 0)} · G ${Math.round(r.gluc || 0)}` : "";
        return `<li class="repas-ligne">
            <div><strong>${echapperHtml(r.libelle || t("repas.sansNom"))}</strong>
                ${enAttente ? `<span class="repas-attente">${t("repas.enAttente")}</span>` : ""}
                <div class="repas-macros-ligne">${macros}</div></div>
            <span class="repas-kcal-ligne">${Math.round(r.kcal || 0)} kcal</span>
            <button type="button" class="repas-suppr" data-id="${echapperHtml(r.id)}" data-attente="${enAttente ? 1 : 0}"
                title="${t("repas.supprimer")}" aria-label="${t("repas.supprimer")}">✕</button>
        </li>`;
    };

    const kcalManuel = j.entree && j.entree.kcal
        ? j.entree.kcal - j.integres.reduce(function(s, r) { return s + (Number(r.kcal) || 0); }, 0) : 0;

    const overlay = document.createElement("div");
    overlay.classList.add("modal-overlay");
    overlay.innerHTML = `
        <div class="modal-box modal-repas">
            <p class="modal-info-titre">${t("repas.titre")} · ${formaterDate(date)}</p>
            <p class="repas-total">${tot.kcal}${obj.kcal ? " / " + obj.kcal : ""} kcal</p>
            <div class="repas-barres">${barresMacros(tot, obj)}</div>
            ${(j.integres.length || j.attente.length)
                ? `<ul class="repas-liste">${j.integres.map(function(r) { return ligne(r, false); }).join("")}${j.attente.map(function(r) { return ligne(r, true); }).join("")}</ul>`
                : `<p class="fieldset-info">${t("repas.aucun")}</p>`}
            ${kcalManuel > 0 ? `<p class="repas-note">${t("repas.manuel")} : ${kcalManuel} kcal</p>` : ""}
            ${j.attente.length ? `<p class="repas-note">${t("repas.attenteExplication")}</p>` : ""}
            <div class="modal-buttons"><button type="button" class="modal-btn-confirmer">OK</button></div>
        </div>`;

    const fermer = function() { overlay.remove(); document.removeEventListener("keydown", surTouche); };
    const surTouche = function(e) { if (e.key === "Escape") fermer(); };
    overlay.querySelector(".modal-btn-confirmer").addEventListener("click", fermer);
    overlay.addEventListener("click", async function(e) {
        if (e.target === overlay) { fermer(); return; }
        const btn = e.target.closest(".repas-suppr");
        if (!btn) return;
        btn.disabled = true;
        try {
            await supprimerRepas(date, btn.dataset.id, btn.dataset.attente === "1");
            fermer();
            ouvrirRepasDuJour(date);
        } catch (err) {
            fermer();
            afficherInfo(t("repas.erreurTitre"), String(err && err.message || err), "erreur");
        }
    });
    document.addEventListener("keydown", surTouche);
    document.body.appendChild(overlay);
}

async function supprimerRepas(date, id, enAttente) {
    if (enAttente) {
        await retirerRepasEnAttenteFirestore(profilActuel, date, id);
        repasEnAttente[date] = (repasEnAttente[date] || []).filter(function(r) { return r.id !== id; });
        if (!repasEnAttente[date].length) delete repasEnAttente[date];
    } else {
        const entree = entresSuivi.find(function(e) { return e.date === date; });
        if (!entree || !entree.repas) return;
        const r = entree.repas.find(function(x) { return x.id === id; });
        if (!r) return;
        entree.repas = entree.repas.filter(function(x) { return x.id !== id; });
        const reste = (entree.kcal || 0) - (Number(r.kcal) || 0);
        entree.kcal = reste > 0 ? reste : null;
        donneesProfil.suivi = entresSuivi;
        await sauvegarderProfilActuelAsync();
    }
    rafraichirTableau();
    mettreAJourGraphiques();
}

// Icône 🍽 du tableau (colonne date) → détail du jour
document.querySelector("#tableau-suivi-body").addEventListener("click", function(e) {
    const btn = e.target.closest(".btn-repas-jour");
    if (btn) ouvrirRepasDuJour(btn.dataset.date);
});

// Carte "aujourd'hui" du tableau de bord → détail du jour
document.querySelector("#tableau-de-bord").addEventListener("click", function(e) {
    const carte = e.target.closest(".bord-carte-repas");
    if (carte) ouvrirRepasDuJour(carte.dataset.date);
});
document.querySelector("#tableau-de-bord").addEventListener("keydown", function(e) {
    const carte = e.target.closest(".bord-carte-repas");
    if (carte && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); ouvrirRepasDuJour(carte.dataset.date); }
});
