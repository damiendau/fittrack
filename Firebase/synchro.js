// ===== SYNCHRONISATION ENTRE APPAREILS =====
//
// POURQUOI CE FICHIER EXISTE
// Avant, chaque sauvegarde réécrivait TOUT le profil avec la copie en mémoire
// de l'appareil. Un onglet ouvert depuis le matin sur le PC effaçait donc, à
// sa sauvegarde suivante, les repas intégrés entre-temps par le téléphone.
//
// Maintenant on garde la dernière version serveur connue ("base") et on
// fusionne : ce que CET appareil a changé depuis la base + ce que les autres
// ont changé. Les accès Firestore sont dans firebase-config.js ; ici, que des
// fonctions pures, plus le rafraîchissement de l'écran.
// Doit être chargé AVANT firebase-config.js.

// Tableaux dont chaque élément a une identité : on fusionne élément par élément.
// Les autres tableaux (ex. lignes d'une séance) sont pris en bloc.
const CLES_FUSION = {
    suivi: function(e) { return e.date; },
    repas: function(r) { return r.id; },
    entrainements: function(s) { return s.date + "|" + s.jourCode; },
    objectifsHistorique: function(o) { return o.debut; }
};

function clonerDonnees(v) {
    return v === undefined ? undefined : JSON.parse(JSON.stringify(v));
}

function estObjet(v) {
    return v !== null && typeof v === "object" && !Array.isArray(v);
}

// Égalité profonde, insensible à l'ordre des clés (Firestore les réordonne)
function donneesEgales(a, b) {
    if (a === b) return true;
    if (Array.isArray(a) && Array.isArray(b)) {
        return a.length === b.length && a.every(function(x, i) { return donneesEgales(x, b[i]); });
    }
    if (!estObjet(a) || !estObjet(b)) return false;
    const ca = Object.keys(a), cb = Object.keys(b);
    return ca.length === cb.length && ca.every(function(k) {
        return Object.prototype.hasOwnProperty.call(b, k) && donneesEgales(a[k], b[k]);
    });
}

// Fusion à trois voies. `undefined` = absent. Modifié des deux côtés : l'appareil
// local gagne. Supprimé d'un côté mais modifié de l'autre : on garde la donnée.
function fusionner3(base, local, distant, nomChamp) {
    if (donneesEgales(local, base)) return distant;
    if (donneesEgales(distant, base)) return local;
    if (donneesEgales(local, distant)) return local;
    if (local === undefined) return distant;
    if (distant === undefined) return local;
    if (base === undefined && local === null) return distant;

    const cle = CLES_FUSION[nomChamp];
    if (cle && Array.isArray(local) && Array.isArray(distant)) {
        return fusionnerListes(Array.isArray(base) ? base : [], local, distant, cle, nomChamp);
    }
    if (estObjet(local) && estObjet(distant)) {
        return fusionnerObjets(estObjet(base) ? base : {}, local, distant);
    }
    return local;
}

function fusionnerObjets(base, local, distant) {
    const res = {};
    Object.keys(Object.assign({}, distant, local)).forEach(function(k) {
        const v = fusionner3(base[k], local[k], distant[k], k);
        if (v !== undefined) res[k] = v;
    });
    return res;
}

function fusionnerListes(base, local, distant, cle, nomChamp) {
    const indexer = function(liste) {
        const m = new Map();
        liste.forEach(function(e) { m.set(cle(e), e); });
        return m;
    };
    const b = indexer(base), l = indexer(local), d = indexer(distant);
    const res = [];
    new Set([...d.keys(), ...l.keys()]).forEach(function(k) {
        let v = fusionner3(b.get(k), l.get(k), d.get(k), null);
        if (v === undefined) return;
        if (nomChamp === "suivi" && l.get(k) && d.get(k)) v = recalerKcal(b.get(k), l.get(k), d.get(k), v);
        res.push(v);
    });
    return res;
}

// `kcal` est un TOTAL (repas détaillés + saisie à la main). Si deux appareils
// ajoutent chacun un repas, garder l'un des deux totaux perdrait des kcal : on
// fusionne la part saisie à la main, puis on rajoute la somme des repas fusionnés.
function recalerKcal(base, local, distant, fusion) {
    if (!local.repas && !distant.repas) return fusion;
    const somme = function(e) {
        return ((e && e.repas) || []).reduce(function(s, r) { return s + (Number(r.kcal) || 0); }, 0);
    };
    const aLaMain = function(e) { return e ? (Number(e.kcal) || 0) - somme(e) : 0; };
    const mb = aLaMain(base), ml = aLaMain(local), md = aLaMain(distant);
    const main = Math.abs(ml - mb) > 0.01 ? ml : md;
    const total = Math.round((main + somme(fusion)) * 100) / 100;
    return Object.assign({}, fusion, { kcal: total > 0 ? total : null });
}

// Recopie `source` DANS `cible` en gardant les mêmes objets : entresSuivi et les
// cellules en cours d'édition pointent dessus, les remplacer casserait ces liens.
function recopierDans(cible, source, nomChamp) {
    if (Array.isArray(cible)) {
        const cle = CLES_FUSION[nomChamp];
        const anciens = new Map();
        if (cle) cible.forEach(function(e) { anciens.set(cle(e), e); });
        const contenu = source.map(function(e) {
            const ancien = cle && anciens.get(cle(e));
            return ancien ? recopierDans(ancien, e, null) : clonerDonnees(e);
        });
        cible.length = 0;
        contenu.forEach(function(e) { cible.push(e); });
        return cible;
    }
    Object.keys(cible).forEach(function(k) { if (source[k] === undefined) delete cible[k]; });
    Object.keys(source).forEach(function(k) {
        const a = cible[k], n = source[k];
        if ((Array.isArray(a) && Array.isArray(n)) || (estObjet(a) && estObjet(n))) recopierDans(a, n, k);
        else cible[k] = clonerDonnees(n);
    });
    return cible;
}

// ----- Écran : afficher ce qui vient d'arriver d'un autre appareil -----
// On ne touche pas à ce qui est en cours de saisie.
function afficherChangementsDistants(nom) {
    if (nom !== profilActuel || !donneesProfil) return;
    if (!document.querySelector(".input-inline")) rafraichirTableau();
    mettreAJourGraphiques();

    const zone = document.querySelector("#entrainement-contenu");
    if (zone && !zone.contains(document.activeElement)) {
        if (brouillonJournal && !brouillonJournal.modifie) brouillonJournal = null;
        rafraichirEntrainement();
    }
}
