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
        });
        return profils;
    };

    // Sauvegarder UN profil (écriture ou mise à jour)
    window.sauvegarderProfilFirestore = async function(nom, donnees) {
        const user = auth.currentUser;
        if (!user) return;

        await db.collection("users").doc(user.uid)
            .collection("profils").doc(nom).set(donnees);
    };

    // Supprimer UN profil
    window.supprimerProfilFirestore = async function(nom) {
        const user = auth.currentUser;
        if (!user) return;

        await db.collection("users").doc(user.uid)
            .collection("profils").doc(nom).delete();
    };

    // Sauvegarder TOUS les profils d'un coup (pour l'import)
    // Utilise un "batch" = une seule opération groupée, plus efficace
    window.sauvegarderTousProfilsFirestore = async function(profils) {
        const user = auth.currentUser;
        if (!user) return;

        const batch = db.batch();
        const userProfilsRef = db.collection("users").doc(user.uid).collection("profils");

        for (const nom in profils) {
            batch.set(userProfilsRef.doc(nom), profils[nom]);
        }
        await batch.commit();
    };


    // ===== 4. REPAS ENVOYÉS PAR LE CONNECTEUR CLAUDE =====
    //
    // Le connecteur MCP (dossier connecteur-mcp/) n'écrit JAMAIS dans le
    // document du profil : l'app le réécrit en entier à chaque sauvegarde et
    // effacerait ses ajouts. Il dépose les repas dans une "boîte" à part :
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

        return db.runTransaction(async function(tx) {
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

            tx.update(ref, { suivi: res.suivi });
            refsBoites.forEach(function(r, i) {
                const reste = res.restes[boites[i].date];
                if (reste && reste.length) tx.update(r, { repas: reste });
                else tx.delete(r);
            });
            return res;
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
