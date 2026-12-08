// ===== SYSTÈME DE TRADUCTION (i18n) =====
// i18n = "internationalization" (18 lettres entre le i et le n !)
//
// Comment ça marche :
// 1. Chaque texte de l'interface a une CLÉ unique (ex: "nav.profil")
// 2. Cet objet contient la traduction de chaque clé pour chaque langue
// 3. Dans le HTML, on ajoute data-i18n="nav.profil" sur les éléments
// 4. La fonction appliquerLangue() parcourt tout et remplace les textes
//
// Pour ajouter une nouvelle langue plus tard, il suffit d'ajouter
// un bloc "es": { ... } (espagnol) ou "ar": { ... } (arabe) etc.

const traductions = {

    // ===== FRANÇAIS =====
    fr: {

        // --- Navigation (ajout) ---
        "nav.entrainement": "Entraînement",

        // --- Suivi : tour de taille ---
        "suivi.tourTaille": "Tour de taille (cm)",
        "suivi.tourTaillePlaceholder": "1x/semaine",

        // --- Tableau : nouvelles colonnes ---
        "tableau.moyenne7j": "Moy. 7j",
        "tableau.tendance7j": "Tend. /sem",
        "tableau.tourTaille": "Tour taille",

        // --- Tableau de bord ---
        "bord.vide": "Ajoute une pesée pour voir ton tableau de bord.",
        "bord.phase": "Phase en cours",
        "bord.jusquau": "jusqu'au",
        "bord.moy7": "Moyenne 7 jours",
        "bord.poidsJour": "Poids du jour",
        "bord.tendance": "Tendance",
        "bord.parSemaine": "par semaine",
        "bord.cibleADate": "Cible à date",
        "bord.kcalJour": "Objectif du jour",
        "bord.mangeAujourdhui": "Mangé aujourd'hui",
        "repas.titre": "Repas du jour",
        "repas.sansNom": "Repas",
        "repas.enAttente": "en attente",
        "repas.supprimer": "Supprimer ce repas",
        "repas.aucun": "Aucun repas détaillé pour ce jour.",
        "repas.manuel": "Saisi à la main (sans détail)",
        "repas.prot": "Protéines",
        "repas.ligneAttente": "Pas encore de pesée · repas en attente",
        "repas.lip": "Lipides",
        "repas.gluc": "Glucides",
        "repas.attenteExplication": "Les repas « en attente » seront ajoutés au suivi dès que tu saisis la pesée de ce jour.",
        "repas.erreurTitre": "Suppression impossible",
        "repas.nbSingulier": "repas",
        "repas.nbPluriel": "repas",
        "bord.tourTaille": "Tour de taille",
        "bord.aMesurer": "à mesurer",
        "bord.verdict.pile": "dans la cible",
        "bord.verdict.tropVite": "tu prends trop vite",
        "bord.verdict.tropLent": "tu peux manger un peu plus",
        "bord.verdict.retard": "en retard sur la sèche",
        "bord.verdict.avance": "en avance",
        "bord.verdict.derive": "dérive du maintien",
        "bord.verdict.audessus": "au-dessus du plafond",
        "bord.verdict.endessous": "sous le plafond",
        "bord.selonPesee": "d'après la pesée du",

        // --- Objectif ---
        "local.quitterTitre": "Repasser en ligne ? ({0} entrées en stockage local)",
        "local.quitterAvertissement": "Tu vas arriver sur l'écran de connexion Google. Tes {0} entrées locales RESTENT dans ce navigateur mais ne s'afficheront plus : la version en ligne lit Firestore. Pour les récupérer en ligne, exporte-les d'abord (bouton Exporter), puis importe le fichier une fois connecté.",
        "objectif.manuel": "Objectif manuel",

        // --- Graphiques (ajouts) ---
        "graphiques.moyenne7j": "Moyenne 7 jours",
        "graphiques.tourTaille": "Tour de taille",
        "graphiques.axeTaille": "Tour de taille (cm)",
        "graphiques.tailleInvite": "Mesure ton tour de taille au nombril, à jeun, une fois par semaine. Il faut 2 mesures pour tracer la courbe.",

        // --- Entraînement ---
        "entr.badge.poly": "Polyarticulaire",
        "entr.badge.iso": "Isolation",
        "entr.badge.optionnel": "Optionnel",
        "entr.legende": "Comment lire les exercices",
        "entr.legende.poly": "plusieurs articulations, lourd — jamais à l'échec",
        "entr.legende.iso": "un seul muscle — seule la dernière série va à l'échec",
        "entr.legende.optionnel": "à sauter en premier si tu manques de temps",
        "entr.titre": "Mon Entraînement",
        "entr.ongletProgramme": "Programme",
        "entr.ongletRepas": "Repas & timing",
        "entr.ongletJournal": "Journal des charges",
        "entr.splitActuel": "Split actuel",
        "entr.split5j": "5 séances fixes : Push / Pull / Jambes quadri / Upper / Jambes ischios",
        "entr.frequenceNote": "Lundi à vendredi, repos samedi et dimanche. Chaque groupe musculaire est travaillé 2x par semaine (contre 1,25x avec l'ancienne rotation), et les jambes passent de 1 à 2 séances.",
        "entr.exos": "exercices",
        "entr.pointCle": "Point clé",
        "entr.alternatives": "Alternatives si la machine est prise",
        "entr.voirVideo": "Voir la technique (recherche YouTube)",
        "entr.cardio": "Cardio de la phase",
        "entr.regles": "Règles qui s'appliquent à toutes les séances",
        "entr.avertissement": "Les schémas sont des aide-mémoires de trajectoire, pas des références de forme : pour la technique, regarde la vidéo. En cas de douleur articulaire persistante, arrête l'exercice et fais-toi conseiller par un kiné ou un coach sur place.",

        // --- Repas ---
        "repas.pasDObjectif": "Aucun objectif défini pour aujourd'hui.",
        "repas.principes": "Les 4 principes à retenir",
        "repas.p1": "Répartition des protéines : 4 doses de 35-45 g valent mieux que 2 doses de 90 g. La synthèse protéique se relance à chaque dose.",
        "repas.p2": "Glucides concentrés autour de la séance (pré, intra, post) et le soir. C'est là qu'ils servent à quelque chose.",
        "repas.p3": "Lipides bas autour de l'entraînement (ils ralentissent la digestion et c'est ce qui provoque la nausée), majoritaires le soir.",
        "repas.p4": "Le jeûne de 16 h n'est pas un problème en soi, mais il t'oblige à 2 repas géants. En sèche ça marchait, en prise de masse à 2400 kcal c'est le principal frein.",

        // --- Journal ---
        "journal.enregistrement": "Enregistrement…",
        "journal.okTitre": "Séance enregistrée",
        "journal.okTexte": "Tes charges sont sauvegardées.",
        "journal.koTitre": "Échec de l'enregistrement",
        "journal.koTexte": "Tes charges n'ont PAS été sauvegardées. Vérifie ta connexion et réessaie — ne quitte pas la page avant d'avoir une confirmation.",
        "journal.resumeNouveau": "{0} du {1} — {2} exercice(s) enregistré(s).",
        "journal.resumeMaj": "{0} du {1} — séance mise à jour, {2} exercice(s).",
        "journal.resumeVide": "Séance du {0} supprimée (tous les champs étaient vides).",
        "objectif.planActif": "Ce calcul est <strong>indicatif</strong>. Tes calories sont pilotées par ton plan de phases : <strong>{0}</strong>, soit <strong>{1} kcal/jour</strong>. Rien n'a été modifié.",
        "profil.poidsAuto": "Calé automatiquement sur la moyenne 7 jours de ton suivi.",
        "journal.date": "Date de la séance",
        "journal.derniereSeance": "Dernière séance de ce type :",
        "journal.objectifBattre": "objectif : battre au moins une ligne.",
        "journal.premiereFois": "Première séance de ce type — les valeurs saisies serviront de référence la prochaine fois.",
        "journal.precedent": "Précédent",
        "journal.placeholder": "ex : 60x8, 60x8, 55x9",
        "journal.sauver": "Enregistrer la séance",
        "journal.enregistre": "Séance enregistrée",
        "journal.aide": "Note ce que tu as réellement fait, série par série (poids x reps, séparés par des virgules). « Préc. » = la dernière fois que tu as fait CET exercice (même s'il a été sauté depuis, et quel que soit le jour), dans la salle choisie en priorité. 🏆 PB = ta série la plus lourde. Objectif : battre au moins une ligne, soit +2,5 kg soit +1 rep. ⠿ pour réordonner, ⚙ pour la prise, la poignée et la hauteur de poulie. Ta saisie est gardée sur ce téléphone tant que tu n'as pas enregistré.",
        "journal.salle": "Salle",
        "journal.copierStrava": "📋 Copier pour Strava",
        "journal.historique": "Dernières séances",
        "journal.historiqueVide": "Aucune séance enregistrée pour l'instant.",
        "journal.historiqueTout": "Tout afficher ({0})",
        "journal.historiqueMoins": "Afficher moins",
        "journal.nbExos": "{0} exo(s)",
        "journal.copieOk": "✓ Description copiée — colle-la dans ton activité Strava",
        "journal.copieVideTitre": "Rien à copier",
        "journal.copieVide": "Aucun exercice n'est rempli dans cette séance.",
        "journal.copieEchecTitre": "Copie impossible",
        "journal.copieEchecTexte": "Ton navigateur a bloqué la copie. Sélectionne le texte ci-dessous et copie-le :",
        "journal.prec": "Préc.",
        "journal.jamaisFait": "Jamais fait — cette séance servira de référence.",
        "journal.pb": "PB",
        "journal.pbTitre": "Record (série la plus lourde) : {0}, le {1}",
        "journal.nouveauPb": "🏆 Nouveau PB !",
        "journal.autreSalleTitre": "Pas encore fait dans cette salle : valeur de l'autre salle",
        "journal.options": "Prise, poignée, hauteur de poulie",
        "journal.prise": "Prise",
        "journal.prise.pronation": "Pronation",
        "journal.prise.supination": "Supination",
        "journal.prise.neutre": "Neutre",
        "journal.priseCourt.pronation": "Pron.",
        "journal.priseCourt.supination": "Supi.",
        "journal.priseCourt.neutre": "Neutre",
        "journal.poignee": "Poignée",
        "journal.grip.triangle": "Triangle",
        "journal.grip.corde": "Corde",
        "journal.grip.poignee": "Poignée simple",
        "journal.grip.ergo": "Poignée ergo",
        "journal.grip.barre-neutre": "Barre neutre",
        "journal.grip.barre-coudee": "Barre coudée large",
        "journal.grip.barre-v": "Barre en V",
        "journal.hauteur": "Hauteur de poulie",
        "journal.hauteurCourt": "H",
        "journal.hauteurPlaceholder": "cran",
        "journal.cran": "Cran du siège",
        "journal.cranCourt": "Cran ",
        "journal.cranPlaceholder": "n°",
        "journal.deplacer": "Glisser pour réordonner",
        "journal.choisirAlt": "Changer d'exercice (alternatives)",
        "journal.nonEnregistre": "● Non enregistré",
        "journal.brouillonRestaure": "Saisie non enregistrée restaurée.",
        "journal.brouillonAbandonner": "Abandonner",
        "journal.planPerso": "plan perso",
        "journal.planDefaut": "📌 Définir comme plan par défaut",
        "journal.planReset": "↺ Revenir au plan du programme",
        "journal.planOkTitre": "Plan par défaut mis à jour",
        "journal.planOkTexte": "{0} : cet ordre et ces exercices seront proposés à chaque nouvelle séance.",
        "journal.planResetTexte": "{0} : retour à l'ordre et aux exercices du programme.",

        // --- Écran connexion ---
        "connexion.sousTitre": "Connectez-vous pour accéder à vos données",
        "connexion.google": "Se connecter avec Google",
        "connexion.deconnexion": "Se déconnecter",
        "connexion.erreur": "Erreur de connexion. Réessayez.",
        "connexion.chargement": "Chargement...",

        // --- Écran sélection profil ---
        "ecran.titre": "FitTrack",
        "ecran.sousTitre": "Choisissez un profil",
        "ecran.aucunProfil": "Aucun profil existant. Créez-en un !",
        "ecran.placeholder": "Nom du nouveau profil",
        "ecran.creer": "Créer un profil",
        "ecran.importer": "Importer des données",

        // --- Profil items ---
        "profil.entrees": "entrées de suivi",
        "profil.nonDefini": "Non défini",
        "profil.viderDonnees": "Vider données",
        "profil.supprimer": "Supprimer",

        // --- Navigation ---
        "nav.profil": "Profil",
        "nav.objectif": "Objectif",
        "nav.suivi": "Suivi",
        "nav.graphiques": "Graphiques",
        "nav.exporter": "Exporter",
        "nav.changerProfil": "Changer de profil",

        // --- Section Profil ---
        "profil.titre": "Mon Profil",
        "profil.genre": "Genre",
        "profil.homme": "Homme",
        "profil.femme": "Femme",
        "profil.age": "Âge (années)",
        "profil.taille": "Taille (cm)",
        "profil.poids": "Poids (kg)",
        "profil.activite": "Activité physique",
        "profil.selectSports": "Sélectionnez vos sports :",
        "profil.seances": "Séances/semaine",
        "profil.kcalSeance": "Kcal/séance (vide = auto)",
        "profil.formule": "Formule de calcul métabolisme",
        "profil.btnCalculer": "Calculer mes résultats",

        // --- Sports ---
        "sport.musculation": "Musculation",
        "sport.course": "Course à pied",
        "sport.natation": "Natation",
        "sport.cyclisme": "Cyclisme",
        "sport.football": "Football",
        "sport.basketball": "Basketball",
        "sport.yoga": "Yoga",
        "sport.boxe": "Boxe",
        "sport.crossfit": "CrossFit",

        // --- Résultats profil ---
        "resultat.votreImc": "Votre IMC",
        "resultat.img": "Indice de Masse Grasse",
        "resultat.metabolisme": "Métabolisme de base",
        "resultat.tdee": "Dépense énergétique totale (TDEE)",
        "resultat.kcalJour": "kcal/jour",
        "resultat.aucunSport": "Aucun sport sélectionné",

        // --- Catégories IMC ---
        "imc.maigreur": "Maigreur",
        "imc.normal": "Normal",
        "imc.surpoids": "Surpoids",
        "imc.obesiteModere": "Obésité modérée",
        "imc.obesiteSevere": "Obésité sévère",
        "imc.morbide": "Morbide",

        // --- Catégories IMC (résultat texte) ---
        "imc.cat.maigreur": "Insuffisance pondérale",
        "imc.cat.normal": "Poids normal",
        "imc.cat.surpoids": "Surpoids",
        "imc.cat.obesiteModere": "Obésité modérée",
        "imc.cat.obesiteSevere": "Obésité sévère",
        "imc.cat.morbide": "Obésité morbide",

        // --- Section Objectif ---
        "objectif.titre": "Mon Objectif",
        "objectif.type": "Type d'objectif",
        "objectif.priseDeMasse": "Prise de masse",
        "objectif.seche": "Sèche",
        "objectif.maintien": "Maintien",
        "objectif.poidsCible": "Poids cible (kg)",
        "objectif.dateCible": "Date cible",
        "objectif.btnDefinir": "Définir mon objectif",

        // --- Résultats objectif ---
        "objectif.resultat.objectif": "Objectif",
        "objectif.resultat.echeance": "Échéance",
        "objectif.resultat.diffPoids": "Différence de poids",
        "objectif.resultat.apportKcal": "Apport kcal journalier recommandé",
        "objectif.resultat.surplus": "Surplus",
        "objectif.resultat.deficit": "Déficit",
        "objectif.resultat.jours": "jours",
        "objectif.resultat.kgSemaine": "kg/semaine",
        "objectif.resultat.ok": "✅ Objectif réaliste et sain. Bon courage !",

        // --- Alertes objectif ---
        "objectif.alerte.profilManquant": "⚠️ Veuillez d'abord remplir et valider votre profil avant de définir un objectif.",
        "objectif.alerte.dateFutur": "⚠️ La date cible doit être dans le futur.",
        "objectif.alerte.prisePoidsSup": "⚠️ Pour une prise de masse, le poids cible doit être supérieur à votre poids actuel",
        "objectif.alerte.sechePoidsInf": "⚠️ Pour une sèche, le poids cible doit être inférieur à votre poids actuel",
        "objectif.alerte.maintienPoids": "⚠️ Pour un maintien, le poids cible doit être proche de votre poids actuel (±1 kg). Poids actuel :",
        "objectif.alerte.rythme": "⚠️ Votre objectif implique {0} kg/semaine. Un rythme supérieur à 1 kg/semaine est généralement déconseillé.",
        "objectif.alerte.kcalBas": "⚠️ L'apport calculé ({0} kcal) est trop bas. Minimum recommandé : {1} kcal/jour.",

        // --- Section Suivi ---
        "suivi.titre": "Suivi quotidien",
        "suivi.date": "Date",
        "suivi.poidsJour": "Poids du jour (kg)",
        "suivi.kcalIngerees": "Kcal ingérées",
        "suivi.placeholder": "Saisie manuelle",
        "suivi.btnCalculerKcal": "Calculer mes kcal",
        "suivi.btnAjouter": "Ajouter au suivi",
        "suivi.moisPrecedent": "← Mois précédent",
        "suivi.moisSuivant": "Mois suivant →",
        "suivi.aucuneEntree": "Aucune entrée pour ce mois.",

        // --- En-têtes tableau ---
        "tableau.date": "Date",
        "tableau.poidsReel": "Poids réel",
        "tableau.objDate": "Obj. à date",
        "tableau.diffDate": "Diff. à date",
        "tableau.objFinal": "Obj. final",
        "tableau.diffFinal": "Diff. final",
        "tableau.masseGrasse": "% Masse grasse",
        "tableau.kcalIngerees": "Kcal ingérées",
        "tableau.kcalObjectif": "Kcal objectif",
        "tableau.diffKcal": "Diff. kcal",

        // --- Panneau aliments ---
        "aliments.titre": "Calculateur de calories",
        "aliments.recherche": "Rechercher un aliment (ex: poulet, riz, pomme...)",
        "aliments.valider": "Valider",
        "aliments.pour100g": "pour 100g",

        // --- Section Graphiques ---
        "graphiques.titre": "Mes Graphiques",
        "graphiques.journalier": "Journalier",
        "graphiques.mensuel": "Mensuel",
        "graphiques.poids": "Évolution du poids",
        "graphiques.calories": "Évolution des calories",
        "graphiques.vide": "Ajoutez des entrées dans le suivi pour voir les graphiques.",
        "graphiques.poidsReel": "Poids réel",
        "graphiques.poidsObjectif": "Poids objectif",
        "graphiques.kcalIngerees": "Kcal ingérées",
        "graphiques.kcalObjectif": "Kcal objectif",
        "graphiques.axePoids": "Poids (kg)",
        "graphiques.axeCalories": "Calories (kcal)",

        // --- Modals ---
        "modal.annuler": "Annuler",
        "modal.confirmer": "Confirmer",
        "modal.viderDonnees": "Voulez-vous supprimer les données de suivi de {0} ?",
        "modal.viderAvertissement": "Le profil sera conservé mais toutes les entrées de suivi seront perdues.",
        "modal.supprimerProfil": "Voulez-vous supprimer le profil {0} ?",
        "modal.supprimerAvertissement": "Cette action est irréversible. Toutes les données seront perdues.",
        "modal.importer": "Importer ces données ?",
        "modal.importerAvertissement": "Fusion par date : aucune pesée existante ne sera perdue. Si une même date existe des deux côtés, la valeur du fichier importé remplace la tienne.",

        // --- Alertes ---
        "alerte.profilExiste": "Un profil avec ce nom existe déjà !",
        "alerte.fichierInvalide": "Fichier invalide !",
        "alerte.erreurLecture": "Erreur lors de la lecture du fichier : ",

        // --- Mois ---
        "mois.0": "Janvier",
        "mois.1": "Février",
        "mois.2": "Mars",
        "mois.3": "Avril",
        "mois.4": "Mai",
        "mois.5": "Juin",
        "mois.6": "Juillet",
        "mois.7": "Août",
        "mois.8": "Septembre",
        "mois.9": "Octobre",
        "mois.10": "Novembre",
        "mois.11": "Décembre",

        // --- Détails sports (format dans les résultats) ---
        "sport.detail": "{0} : {1}x/sem à {2} kcal"
    },

    // ===== ANGLAIS =====
    en: {

        // --- Login screen ---
        "connexion.sousTitre": "Sign in to access your data",
        "connexion.google": "Sign in with Google",
        "connexion.deconnexion": "Sign out",
        "connexion.erreur": "Login failed. Please try again.",
        "connexion.chargement": "Loading...",

        // --- Profile selection screen ---
        "ecran.titre": "FitTrack",
        "ecran.sousTitre": "Choose a profile",
        "ecran.aucunProfil": "No existing profiles. Create one!",
        "ecran.placeholder": "New profile name",
        "ecran.creer": "Create a profile",
        "ecran.importer": "Import data",

        // --- Profile items ---
        "profil.entrees": "tracking entries",
        "profil.nonDefini": "Not set",
        "profil.viderDonnees": "Clear data",
        "profil.supprimer": "Delete",

        // --- Navigation ---

        // --- Navigation (added) ---
        "nav.entrainement": "Training",

        // --- Tracking: waist ---
        "suivi.tourTaille": "Waist (cm)",
        "suivi.tourTaillePlaceholder": "1x/week",

        // --- Table: new columns ---
        "tableau.moyenne7j": "7-day avg",
        "tableau.tendance7j": "Trend /wk",
        "tableau.tourTaille": "Waist",

        // --- Dashboard ---
        "bord.vide": "Add a weigh-in to see your dashboard.",
        "bord.phase": "Current phase",
        "bord.jusquau": "until",
        "bord.moy7": "7-day average",
        "bord.poidsJour": "Today's weight",
        "bord.tendance": "Trend",
        "bord.parSemaine": "per week",
        "bord.cibleADate": "Target to date",
        "bord.kcalJour": "Today's target",
        "bord.mangeAujourdhui": "Eaten today",
        "repas.titre": "Meals of the day",
        "repas.sansNom": "Meal",
        "repas.enAttente": "pending",
        "repas.supprimer": "Delete this meal",
        "repas.aucun": "No detailed meal for this day.",
        "repas.manuel": "Typed by hand (no detail)",
        "repas.prot": "Protein",
        "repas.ligneAttente": "No weigh-in yet · meals pending",
        "repas.lip": "Fat",
        "repas.gluc": "Carbs",
        "repas.attenteExplication": "Pending meals will be added to the log as soon as you enter that day's weigh-in.",
        "repas.erreurTitre": "Could not delete",
        "repas.nbSingulier": "meal",
        "repas.nbPluriel": "meals",
        "bord.tourTaille": "Waist",
        "bord.aMesurer": "to measure",
        "bord.verdict.pile": "on target",
        "bord.verdict.tropVite": "gaining too fast",
        "bord.verdict.tropLent": "you can eat a bit more",
        "bord.verdict.retard": "behind on the cut",
        "bord.verdict.avance": "ahead of schedule",
        "bord.verdict.derive": "drifting from maintenance",
        "bord.verdict.audessus": "above the ceiling",
        "bord.verdict.endessous": "below the ceiling",
        "bord.selonPesee": "based on the weigh-in of",

        // --- Goal ---
        "local.quitterTitre": "Switch back online? ({0} entries in local storage)",
        "local.quitterAvertissement": "You will land on the Google sign-in screen. Your local entries STAY in this browser but will no longer be displayed: the online version reads Firestore. To bring them online, export them first (Export button), then import the file once signed in.",
        "objectif.manuel": "Manual goal",

        // --- Charts (added) ---
        "graphiques.moyenne7j": "7-day average",
        "graphiques.tourTaille": "Waist",
        "graphiques.axeTaille": "Waist (cm)",
        "graphiques.tailleInvite": "Measure your waist at the navel, fasted, once a week. Two measurements are needed to draw the curve.",

        // --- Training ---
        "entr.badge.poly": "Compound",
        "entr.badge.iso": "Isolation",
        "entr.badge.optionnel": "Optional",
        "entr.legende": "How to read the exercises",
        "entr.legende.poly": "multiple joints, heavy - never to failure",
        "entr.legende.iso": "single muscle - only the last set goes to failure",
        "entr.legende.optionnel": "first to drop if you are short on time",
        "entr.titre": "My Training",
        "entr.ongletProgramme": "Program",
        "entr.ongletRepas": "Meals & timing",
        "entr.ongletJournal": "Load log",
        "entr.splitActuel": "Current split",
        "entr.split5j": "5 fixed sessions: Push / Pull / Legs quads / Upper / Legs hamstrings",
        "entr.frequenceNote": "Monday to Friday, rest Saturday and Sunday. Every muscle group is trained 2x per week (versus 1.25x with the old rotation), and legs go from 1 to 2 sessions.",
        "entr.exos": "exercises",
        "entr.pointCle": "Key cue",
        "entr.alternatives": "Alternatives if the machine is taken",
        "entr.voirVideo": "See the technique (YouTube search)",
        "entr.cardio": "Cardio for this phase",
        "entr.regles": "Rules that apply to every session",
        "entr.avertissement": "The diagrams are movement-path reminders, not form references: for technique, watch the video. If a joint hurts persistently, stop the exercise and get advice from a physio or an on-site coach.",

        // --- Meals ---
        "repas.pasDObjectif": "No goal set for today.",
        "repas.principes": "The 4 principles to remember",
        "repas.p1": "Protein distribution: 4 doses of 35-45 g beat 2 doses of 90 g. Protein synthesis restarts with each dose.",
        "repas.p2": "Carbs concentrated around the session (pre, intra, post) and in the evening. That is where they do something.",
        "repas.p3": "Fats low around training (they slow digestion, which is what causes the nausea), mostly in the evening.",
        "repas.p4": "A 16-hour fast is not a problem in itself, but it forces you into 2 giant meals. That worked on a cut; on a bulk at 2400 kcal it is the main obstacle.",

        // --- Log ---
        "journal.enregistrement": "Saving…",
        "journal.okTitre": "Session saved",
        "journal.okTexte": "Your loads have been saved.",
        "journal.koTitre": "Save failed",
        "journal.koTexte": "Your loads were NOT saved. Check your connection and try again - do not leave the page before you get a confirmation.",
        "journal.resumeNouveau": "{0} on {1} - {2} exercise(s) saved.",
        "journal.resumeMaj": "{0} on {1} - session updated, {2} exercise(s).",
        "journal.resumeVide": "Session of {0} deleted (all fields were empty).",
        "objectif.planActif": "This calculation is <strong>informational only</strong>. Your calories are driven by your phase plan: <strong>{0}</strong>, i.e. <strong>{1} kcal/day</strong>. Nothing was changed.",
        "profil.poidsAuto": "Automatically synced with the 7-day average from your tracking.",
        "journal.date": "Session date",
        "journal.derniereSeance": "Last session of this type:",
        "journal.objectifBattre": "target: beat at least one line.",
        "journal.premiereFois": "First session of this type - what you enter will be the reference next time.",
        "journal.precedent": "Previous",
        "journal.placeholder": "e.g. 60x8, 60x8, 55x9",
        "journal.sauver": "Save session",
        "journal.enregistre": "Session saved",
        "journal.aide": "Log what you actually did, set by set (weight x reps, comma-separated). \"Last\" = the last time you did THIS exercise (even if you skipped it since, whatever the day), preferably at the selected gym. 🏆 PB = your heaviest set. Goal: beat at least one line, either +2.5 kg or +1 rep. ⠿ to reorder, ⚙ for grip type, handle and pulley height. What you type is kept on this phone until you save.",
        "journal.salle": "Gym",
        "journal.copierStrava": "📋 Copy for Strava",
        "journal.historique": "Recent sessions",
        "journal.historiqueVide": "No session saved yet.",
        "journal.historiqueTout": "Show all ({0})",
        "journal.historiqueMoins": "Show less",
        "journal.nbExos": "{0} exercise(s)",
        "journal.copieOk": "✓ Description copied - paste it into your Strava activity",
        "journal.copieVideTitre": "Nothing to copy",
        "journal.copieVide": "No exercise is filled in for this session.",
        "journal.copieEchecTitre": "Copy failed",
        "journal.copieEchecTexte": "Your browser blocked the copy. Select the text below and copy it:",
        "journal.prec": "Last",
        "journal.jamaisFait": "Never done - this session will be the reference.",
        "journal.pb": "PB",
        "journal.pbTitre": "Best (heaviest set): {0}, on {1}",
        "journal.nouveauPb": "🏆 New PB!",
        "journal.autreSalleTitre": "Not done at this gym yet: value from the other gym",
        "journal.options": "Grip type, handle, pulley height",
        "journal.prise": "Grip",
        "journal.prise.pronation": "Overhand",
        "journal.prise.supination": "Underhand",
        "journal.prise.neutre": "Neutral",
        "journal.priseCourt.pronation": "Over.",
        "journal.priseCourt.supination": "Under.",
        "journal.priseCourt.neutre": "Neutral",
        "journal.poignee": "Handle",
        "journal.grip.triangle": "Row triangle",
        "journal.grip.corde": "Rope",
        "journal.grip.poignee": "Single handle",
        "journal.grip.ergo": "Ergo handle",
        "journal.grip.barre-neutre": "Neutral bar",
        "journal.grip.barre-coudee": "Wide angled bar",
        "journal.grip.barre-v": "V-bar",
        "journal.hauteur": "Pulley height",
        "journal.hauteurCourt": "H",
        "journal.hauteurPlaceholder": "notch",
        "journal.cran": "Seat notch",
        "journal.cranCourt": "Notch ",
        "journal.cranPlaceholder": "no.",
        "journal.deplacer": "Drag to reorder",
        "journal.choisirAlt": "Swap exercise (alternatives)",
        "journal.nonEnregistre": "● Not saved",
        "journal.brouillonRestaure": "Unsaved entries restored.",
        "journal.brouillonAbandonner": "Discard",
        "journal.planPerso": "custom plan",
        "journal.planDefaut": "📌 Set as default plan",
        "journal.planReset": "↺ Back to the programme plan",
        "journal.planOkTitre": "Default plan updated",
        "journal.planOkTexte": "{0}: this order and these exercises will be offered at every new session.",
        "journal.planResetTexte": "{0}: back to the programme's order and exercises.",

        "nav.profil": "Profile",
        "nav.objectif": "Goal",
        "nav.suivi": "Tracking",
        "nav.graphiques": "Charts",
        "nav.exporter": "Export",
        "nav.changerProfil": "Switch profile",

        // --- Profile section ---
        "profil.titre": "My Profile",
        "profil.genre": "Gender",
        "profil.homme": "Male",
        "profil.femme": "Female",
        "profil.age": "Age (years)",
        "profil.taille": "Height (cm)",
        "profil.poids": "Weight (kg)",
        "profil.activite": "Physical activity",
        "profil.selectSports": "Select your sports:",
        "profil.seances": "Sessions/week",
        "profil.kcalSeance": "Kcal/session (empty = auto)",
        "profil.formule": "Metabolism calculation formula",
        "profil.btnCalculer": "Calculate my results",

        // --- Sports ---
        "sport.musculation": "Weight training",
        "sport.course": "Running",
        "sport.natation": "Swimming",
        "sport.cyclisme": "Cycling",
        "sport.football": "Football",
        "sport.basketball": "Basketball",
        "sport.yoga": "Yoga",
        "sport.boxe": "Boxing",
        "sport.crossfit": "CrossFit",

        // --- Profile results ---
        "resultat.votreImc": "Your BMI",
        "resultat.img": "Body Fat Index",
        "resultat.metabolisme": "Basal Metabolic Rate",
        "resultat.tdee": "Total Daily Energy Expenditure (TDEE)",
        "resultat.kcalJour": "kcal/day",
        "resultat.aucunSport": "No sport selected",

        // --- BMI categories ---
        "imc.maigreur": "Underweight",
        "imc.normal": "Normal",
        "imc.surpoids": "Overweight",
        "imc.obesiteModere": "Moderate obesity",
        "imc.obesiteSevere": "Severe obesity",
        "imc.morbide": "Morbid",

        // --- BMI categories (result text) ---
        "imc.cat.maigreur": "Underweight",
        "imc.cat.normal": "Normal weight",
        "imc.cat.surpoids": "Overweight",
        "imc.cat.obesiteModere": "Moderate obesity",
        "imc.cat.obesiteSevere": "Severe obesity",
        "imc.cat.morbide": "Morbid obesity",

        // --- Goal section ---
        "objectif.titre": "My Goal",
        "objectif.type": "Goal type",
        "objectif.priseDeMasse": "Bulk",
        "objectif.seche": "Cut",
        "objectif.maintien": "Maintenance",
        "objectif.poidsCible": "Target weight (kg)",
        "objectif.dateCible": "Target date",
        "objectif.btnDefinir": "Set my goal",

        // --- Goal results ---
        "objectif.resultat.objectif": "Goal",
        "objectif.resultat.echeance": "Deadline",
        "objectif.resultat.diffPoids": "Weight difference",
        "objectif.resultat.apportKcal": "Recommended daily kcal intake",
        "objectif.resultat.surplus": "Surplus",
        "objectif.resultat.deficit": "Deficit",
        "objectif.resultat.jours": "days",
        "objectif.resultat.kgSemaine": "kg/week",
        "objectif.resultat.ok": "✅ Realistic and healthy goal. Good luck!",

        // --- Goal alerts ---
        "objectif.alerte.profilManquant": "⚠️ Please fill in and submit your profile before setting a goal.",
        "objectif.alerte.dateFutur": "⚠️ Target date must be in the future.",
        "objectif.alerte.prisePoidsSup": "⚠️ For bulking, target weight must be higher than your current weight",
        "objectif.alerte.sechePoidsInf": "⚠️ For cutting, target weight must be lower than your current weight",
        "objectif.alerte.maintienPoids": "⚠️ For maintenance, target weight must be close to your current weight (±1 kg). Current weight:",
        "objectif.alerte.rythme": "⚠️ Your goal implies {0} kg/week. A rate above 1 kg/week is generally not recommended.",
        "objectif.alerte.kcalBas": "⚠️ Calculated intake ({0} kcal) is too low. Recommended minimum: {1} kcal/day.",

        // --- Tracking section ---
        "suivi.titre": "Daily Tracking",
        "suivi.date": "Date",
        "suivi.poidsJour": "Today's weight (kg)",
        "suivi.kcalIngerees": "Kcal consumed",
        "suivi.placeholder": "Manual entry",
        "suivi.btnCalculerKcal": "Calculate my kcal",
        "suivi.btnAjouter": "Add to tracking",
        "suivi.moisPrecedent": "← Previous month",
        "suivi.moisSuivant": "Next month →",
        "suivi.aucuneEntree": "No entries for this month.",

        // --- Table headers ---
        "tableau.date": "Date",
        "tableau.poidsReel": "Actual weight",
        "tableau.objDate": "Goal at date",
        "tableau.diffDate": "Diff. at date",
        "tableau.objFinal": "Final goal",
        "tableau.diffFinal": "Final diff.",
        "tableau.masseGrasse": "% Body fat",
        "tableau.kcalIngerees": "Kcal consumed",
        "tableau.kcalObjectif": "Kcal goal",
        "tableau.diffKcal": "Kcal diff.",

        // --- Food panel ---
        "aliments.titre": "Calorie Calculator",
        "aliments.recherche": "Search for a food (e.g. chicken, rice, apple...)",
        "aliments.valider": "Confirm",
        "aliments.pour100g": "per 100g",

        // --- Charts section ---
        "graphiques.titre": "My Charts",
        "graphiques.journalier": "Daily",
        "graphiques.mensuel": "Monthly",
        "graphiques.poids": "Weight Progress",
        "graphiques.calories": "Calorie Progress",
        "graphiques.vide": "Add tracking entries to see the charts.",
        "graphiques.poidsReel": "Actual weight",
        "graphiques.poidsObjectif": "Goal weight",
        "graphiques.kcalIngerees": "Kcal consumed",
        "graphiques.kcalObjectif": "Kcal goal",
        "graphiques.axePoids": "Weight (kg)",
        "graphiques.axeCalories": "Calories (kcal)",

        // --- Modals ---
        "modal.annuler": "Cancel",
        "modal.confirmer": "Confirm",
        "modal.viderDonnees": "Delete tracking data for {0}?",
        "modal.viderAvertissement": "The profile will be kept but all tracking entries will be lost.",
        "modal.supprimerProfil": "Delete profile {0}?",
        "modal.supprimerAvertissement": "This action is irreversible. All data will be lost.",
        "modal.importer": "Import this data?",
        "modal.importerAvertissement": "Merged by date: no existing weigh-in will be lost. Where the same date exists on both sides, the imported value replaces yours.",

        // --- Alerts ---
        "alerte.profilExiste": "A profile with this name already exists!",
        "alerte.fichierInvalide": "Invalid file!",
        "alerte.erreurLecture": "Error reading file: ",

        // --- Months ---
        "mois.0": "January",
        "mois.1": "February",
        "mois.2": "March",
        "mois.3": "April",
        "mois.4": "May",
        "mois.5": "June",
        "mois.6": "July",
        "mois.7": "August",
        "mois.8": "September",
        "mois.9": "October",
        "mois.10": "November",
        "mois.11": "December",

        // --- Sport detail format ---
        "sport.detail": "{0}: {1}x/week at {2} kcal"
    }
};

// ===== FONCTION UTILITAIRE =====
// Récupère une traduction par sa clé, dans la langue active.
// Les {0}, {1}, {2}... sont remplacés par les paramètres passés.
//
// Exemple : t("objectif.alerte.rythme", "1.5")
//           → "⚠️ Votre objectif implique 1.5 kg/semaine..."
//
function t(cle, ...params) {
    // langueActive est définie dans script.js (par défaut "fr")
    const texte = traductions[langueActive] && traductions[langueActive][cle];

    if (!texte) {
        // Si la clé n'existe pas, on affiche la clé elle-même
        // (pratique pour repérer les traductions manquantes !)
        console.warn("Traduction manquante :", cle);
        return cle;
    }

    // Remplacer les {0}, {1}, etc. par les paramètres
    let resultat = texte;
    params.forEach(function(param, index) {
        resultat = resultat.replace("{" + index + "}", param);
    });

    return resultat;
}
