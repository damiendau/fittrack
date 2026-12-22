// ===== FIREBASE — CONFIGURATION ET FONCTIONS =====
//
// Ce fichier fait le pont entre notre app et les services Firebase.
// Il contient :
// 1. La config Firebase (identifie notre projet)
// 2. Les fonctions d'authentification (connexion Google)
// 3. Les fonctions Firestore (lire/écrire les profils)
//
// On utilise la version "compat" du SDK Firebase, qui fonctionne
// avec des balises <script> classiques (pas besoin de bundler/npm).
//
// ⚠️ MODE LOCAL
// Si stockage-local.js a activé MODE_LOCAL, tout ce fichier est court-circuité :
// les six fonctions ci-dessous ont déjà été remplacées par des équivalents
// localStorage. On n'initialise alors pas Firebase du tout, ce qui permet à
// l'app de fonctionner sans réseau et sans déploiement.
//
// Les fonctions sont posées sur `window` (et non en `const`) précisément pour
// que les deux backends soient interchangeables : une déclaration `const auth`
// créerait une liaison lexicale qui masquerait la version locale.

if (typeof MODE_LOCAL !== "undefined" && MODE_LOCAL) {
    console.info("[FitTrack] firebase-config.js ignoré (mode local).");
} else {

    // ===== 1. CONFIGURATION =====

    const firebaseConfig = {
        apiKey: "AIzaSyDs0jScgC7ZaL0GRyapS61q3v0tIbEoMf4",
        authDomain: "fittrack-001.firebaseapp.com",
        projectId: "fittrack-001",
        storageBucket: "fittrack-001.firebasestorage.app",
        messagingSenderId: "1064331194480",
        appId: "1:1064331194480:web:1fd16722d6c4adcbb884b5"
    };

    // Initialiser Firebase — c'est comme "se connecter" au projet
    firebase.initializeApp(firebaseConfig);

    // Raccourcis vers les services qu'on utilise
    window.auth = firebase.auth();
    window.db = firebase.firestore();

    // Le "provider" Google — dit à Firebase qu'on veut utiliser Google
    window.googleProvider = new firebase.auth.GoogleAuthProvider();


    // ===== 2. AUTHENTIFICATION =====

    // Ouvre une popup Google pour se connecter.
    //
    // ⚠️ signInWithPopup ne fonctionne PAS depuis file:// : le navigateur
    // considère l'origine comme opaque et Google refuse la popup. Pour tester
    // en local, il faut servir les fichiers en HTTP (Firebase autorise
    // localhost par défaut dans les domaines autorisés) :
    //     python3 -m http.server 8777
    //     puis http://localhost:8777/index.html
    // Sinon, utiliser le mode local (?local) qui ne demande aucune connexion.
    window.connexionGoogle = function() {
        return auth.signInWithPopup(googleProvider);
    };

    // Déconnexion
    window.deconnexion = function() {
        return auth.signOut();
    };


    // ===== 3. FIRESTORE — Lecture / Écriture des profils =====
    //
    // Structure dans Firestore :
    //   users/{userId}/profils/{nomDuProfil}
    //     → { profil: {...}, objectif: {...}, suivi: [...] }
    //
    // Chaque utilisateur a sa propre "boîte" (userId),
    // et dans cette boîte, un document par profil FitTrack.

    // Récupérer TOUS les profils de l'utilisateur connecté
    window.getTousProfilsFirestore = async function() {
        const user = auth.currentUser;
        if (!user) return {};

        const snapshot = await db.collection("users").doc(user.uid)
            .collection("profils").get();

        const profils = {};
        snapshot.forEach(function(doc) {
            profils[doc.id] = doc.data();
            basesProfils[doc.id] = clonerDonnees(doc.data());
        });
        return profils;
    };

    // Dernière version serveur connue de chaque profil (voir synchro.js)
    const basesProfils = {};
    // Profils dont une sauvegarde a échoué : on retente au retour du réseau
    const aResauver = new Set();

    // Un seul accès à la fois : chacun part du résultat du précédent.
    let fileSync = Promise.resolve();
    function enFile(action) {
        const p = fileSync.then(action);
        fileSync = p.catch(function() {});
        return p;
    }

    // Prend en compte une version serveur dans la copie en mémoire
    function absorberDistant(nom, donnees, distant) {
        const avant = clonerDonnees(donnees);
        const fusion = fusionner3(basesProfils[nom], avant, distant);
        basesProfils[nom] = clonerDonnees(distant);
        if (donneesEgales(fusion, avant)) return;
        recopierDans(donnees, fusion);
        afficherChangementsDistants(nom);
    }

    // Sauvegarder UN profil : on FUSIONNE avec la version serveur, en
    // transaction. Ne jamais revenir à un simple set(), qui effacerait ce que
    // les autres appareils ont écrit depuis le chargement.
    window.sauvegarderProfilFirestore = function(nom, donnees) {
        if (!auth.currentUser) return Promise.resolve();

        return enFile(async function() {
            const envoye = clonerDonnees(donnees);
            const ref = refProfil(nom);
            const fusion = await db.runTransaction(async function(tx) {
                const snap = await tx.get(ref);
                if (!snap.exists) { tx.set(ref, envoye); return envoye; }
                const distant = clonerDonnees(snap.data());
                const res = fusionner3(basesProfils[nom], envoye, distant);
                if (!donneesEgales(res, distant)) tx.set(ref, res);
                return res;
            });
            // Une saisie a pu avoir lieu pendant l'écriture : `envoye` sert de base
            basesProfils[nom] = envoye;
            absorberDistant(nom, donnees, fusion);
            aResauver.delete(nom);
        }).catch(function(err) {
            aResauver.add(nom);
            throw err;
        });
    };

    // Relit le profil sur le serveur (retour sur l'onglet, écriture ailleurs…)
    window.actualiserProfilFirestore = async function(nom, donnees) {
        if (!auth.currentUser) return;
        await enFile(async function() {
            const snap = await refProfil(nom).get({ source: "server" });
            if (snap.exists) absorberDistant(nom, donnees, clonerDonnees(snap.data()));
        });
        if (aResauver.has(nom)) await sauvegarderProfilFirestore(nom, donnees);
    };

    // Écoute en direct le profil ouvert et sa boîte de repas : un onglet resté
    // ouvert se met à jour tout seul. L'écoute ne fait que PRÉVENIR ; la
    // lecture passe par la file, pour ne jamais appliquer une version périmée.
    let arreterEcoute = function() {};
    window.arreterEcouteProfil = function() { arreterEcoute(); arreterEcoute = function() {}; };
    window.ecouterProfilFirestore = function(nom, surProfil, surRepas) {
        arreterEcouteProfil();
        if (!auth.currentUser) return;
        const surErreur = function(err) { console.error("[FitTrack] Écoute interrompue :", err); };
        const a = refProfil(nom).onSnapshot(function(snap) {
            if (snap.metadata.fromCache || !snap.exists) return;
            if (!donneesEgales(clonerDonnees(snap.data()), basesProfils[nom])) surProfil();
        }, surErreur);
        const b = refProfil(nom).collection("repasEnAttente").onSnapshot(function(snap) {
            if (!snap.metadata.fromCache) surRepas();
        }, surErreur);
        arreterEcoute = function() { a(); b(); };
    };

    // Supprimer UN profil
    window.supprimerProfilFirestore = function(nom) {
        if (!auth.currentUser) return Promise.resolve();
        return enFile(async function() {
            await refProfil(nom).delete();
            delete basesProfils[nom];
        });
    };

    // Sauvegarder TOUS les profils (création, import) : même fusion, un par un
    window.sauvegarderTousProfilsFirestore = async function(profils) {
        for (const nom in profils) await sauvegarderProfilFirestore(nom, profils[nom]);
    };


    // ===== 4. REPAS ENVOYÉS PAR LE CONNECTEUR CLAUDE =====
    //
    // Le connecteur MCP (dossier connecteur-mcp/) n'écrit JAMAIS dans le
    // document du profil. Il dépose les repas dans une "boîte" à part :
    //   users/{uid}/profils/{nom}/repasEnAttente/{date}
    //     → { date, repas: [ { id, libelle, kcal, prot, lip, gluc, source, ajouteLe } ] }
    // L'app les intègre ensuite au suivi (voir repas.js).

    function refProfil(nom) {
        return db.collection("users").doc(auth.currentUser.uid)
            .collection("profils").doc(nom);
    }

    // { "2026-12-07": [repas…], … } — uniquement les boîtes non vides
    window.lireRepasEnAttenteFirestore = async function(nom) {
        if (!auth.currentUser) return {};
        const snapshot = await refProfil(nom).collection("repasEnAttente").get();
        const resultat = {};
        snapshot.forEach(function(doc) {
            const repas = doc.data().repas;
            if (Array.isArray(repas) && repas.length) resultat[doc.id] = repas;
        });
        return resultat;
    };

    // Intègre les boîtes des `dates` dans le suivi, en TRANSACTION : le profil
    // et les boîtes sont relus côté serveur, donc rien n'est écrasé même si
    // le connecteur ajoute un repas au même moment. `fusionner` est la
    // fonction pure de repas.js. Renvoie son résultat ({ suivi, restes, modifie }).
    window.integrerRepasFirestore = async function(nom, dates, fusionner) {
        if (!auth.currentUser) return { modifie: false };
        const ref = refProfil(nom);
        const refsBoites = dates.map(function(d) { return ref.collection("repasEnAttente").doc(d); });

        return enFile(async function() {
            const resultat = await db.runTransaction(async function(tx) {
                // Toutes les lectures d'abord (règle des transactions Firestore)
                const snapProfil = await tx.get(ref);
                const boites = [];
                for (const r of refsBoites) {
                    const s = await tx.get(r);
                    boites.push({ date: s.id, repas: s.exists ? (s.data().repas || []) : [] });
                }

                const suivi = (snapProfil.exists && Array.isArray(snapProfil.data().suivi))
                    ? snapProfil.data().suivi : [];
                const res = fusionner(suivi, boites);
                if (!res.modifie) return res;
                res.profil = clonerDonnees(Object.assign({}, snapProfil.data(), { suivi: res.suivi }));

                tx.update(ref, { suivi: res.suivi });
                refsBoites.forEach(function(r, i) {
                    const reste = res.restes[boites[i].date];
                    if (reste && reste.length) tx.update(r, { repas: reste });
                    else tx.delete(r);
                });
                return res;
            });
            if (resultat.profil) absorberDistant(nom, profilsCache[nom], resultat.profil);
            return resultat;
        });
    };

    // Retire un repas encore en attente (jour sans pesée)
    window.retirerRepasEnAttenteFirestore = async function(nom, date, id) {
        if (!auth.currentUser) return;
        const r = refProfil(nom).collection("repasEnAttente").doc(date);
        await db.runTransaction(async function(tx) {
            const s = await tx.get(r);
            if (!s.exists) return;
            const reste = (s.data().repas || []).filter(function(x) { return x.id !== id; });
            if (reste.length) tx.update(r, { repas: reste });
            else tx.delete(r);
        });
    };
}
