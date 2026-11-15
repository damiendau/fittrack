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
}
