import type { LandingZenithCopy } from "./copy-types";

export const landingZenithFr: LandingZenithCopy = {
  meta: { preview: "Aperçu du produit", example: "Données d'exemple", concept: "Visualisation conceptuelle", skipToContent: "Aller au contenu", languageMenu: "Changer de langue", selectLanguage: "Choisir la langue" },
  nav: {
    label: "Principal", home: "Accueil FitConnect", product: "Produit", sports: "Sports", intelligence: "Intelligence",
    ecosystem: "Écosystème", signIn: "Se connecter", getStarted: "Commencer", openMenu: "Ouvrir le menu", closeMenu: "Fermer le menu"
  },
  hero: {
    eyebrow: "FitConnect™ Zenith",
    tagline: "Une app pour tout l'athlète",
    line1: "Chaque signal.",
    line2: "Une prochaine action.",
    sub: "Entraînement, récupération, nutrition et les lieux où vous vous entraînez — réunis dans une app qui vous dit quoi faire ensuite.",
    ctaPrimary: "Commencer",
    ctaSecondary: "Voir comment ça marche",
    chips: ["Profil sportif", "Séance du jour", "Source de récupération"],
    scroll: "Défiler"
  },
  sports: {
    eyebrow: "Une app. Tous les sports.",
    title: ["Une plateforme.", "Tous les sports.", "Votre progression."],
    body: "Chaque sport a ses types de séance, ses métriques, sa stratégie de progression et son profil nutritionnel — une séance de force n'est jamais traitée comme une sortie longue.",
    registry: "{count} profils sportifs",
    chapterLabel: "Chapitre",
    chapters: {
      run: { word: "Courir", sport: "Course", line: "Footing, tempo, fractionné, sortie longue — au rythme du plan." },
      ride: { word: "Rouler", sport: "Cyclisme", line: "Cols, sorties et itinéraires, lus comme de l'entraînement." },
      football: { word: "Frapper", sport: "Football", line: "Charge de match et entraînements dans la même semaine." },
      court: { word: "Monter", sport: "Basket", line: "Puissance, condition et récupération entre les matchs." },
      tennis: { word: "Servir", sport: "Tennis", line: "Séances sur le court équilibrées avec la force." },
      swim: { word: "Nager", sport: "Natation", line: "Séries, distance et rythme dans l'eau." },
      row: { word: "Ramer", sport: "Aviron", line: "Endurance, pièces et ergomètre." },
      fight: { word: "Combattre", sport: "Boxe", line: "Rounds, technique et phases de préparation." },
      lift: { word: "Soulever", sport: "Force", line: "Blocs, progressions et décharges." },
      mtb: { word: "Descendre", sport: "VTT", line: "Sentiers, technique et descentes, comptés comme entraînement." },
      bjj: { word: "Rouler", sport: "Jiu-jitsu brésilien", line: "Rounds, positions et technique, un camp après l'autre." }
    }
  },
  journey: {
    arc: ["Un athlète", "Plusieurs sports", "Une intelligence", "Un écosystème", "FitConnect™"],
    index: "Un athlète, chapitre après chapitre"
  },
  feed: {
    eyebrow: "Feed",
    title: "Voyez ce qui compte ensuite.",
    body: "Votre feed s'ouvre sur une prochaine action claire issue du plan du jour — puis les personnes et séances que vous suivez.",
    points: [
      "Votre prochaine action vient directement du plan du jour.",
      "Stories et publications des athlètes que vous suivez.",
      "Quand quelque chose n'est pas encore disponible, il le dit."
    ],
    screen: {
      title: "Feed", stories: "Stories", addStory: "Ajouter", you: "Vous", nextAction: "Votre prochaine action",
      workout: "Sortie tempo", workoutMeta: "Course · 42 min · Construction", start: "Démarrer",
      postTitle: "Vous", postMeta: "Séance du matin", postBody: "Tempo bouclé. Dernier bloc plus rapide que le premier."
    }
  },
  recovery: {
    eyebrow: "Forme et récupération",
    title: "Vos données deviennent une décision.",
    body: "FitConnect transforme les signaux que vous connectez en une lecture de forme — et ajuste le plan du jour quand il le faut.",
    steps: [
      { label: "Données", text: "Sommeil, fréquence cardiaque et charge des sources que vous connectez." },
      { label: "Interprétation", text: "La forme n'est calculée que s'il existe un vrai signal." },
      { label: "Action", text: "La séance du jour s'adapte — ou explique clairement pourquoi non." }
    ],
    ringLabel: "Forme",
    connected: "Source connectée",
    notConnected: "Non connecté",
    notConnectedBody: "Pas de source, pas de score. FitConnect ne devine jamais votre récupération.",
    footnote: "FitConnect aide aux décisions d'entraînement. Ce n'est pas un dispositif médical et il ne pose aucun diagnostic."
  },
  train: {
    eyebrow: "S'entraîner",
    title: "Votre centre de commande.",
    body: "Choisissez votre sport, ouvrez la séance du jour et lancez-vous. Forme, récupération et semaine d'un coup d'œil.",
    points: [
      "Séances guidées construites avec les blocs de votre sport.",
      "Forme et récupération à côté du bouton de départ.",
      "Votre semaine, séance après séance."
    ],
    blocks: [{ label: "Échauffement", meta: "8 min" }, { label: "Principal", meta: "26 min" }, { label: "Retour au calme", meta: "8 min" }],
    screen: {
      title: "S'entraîner", selectedSport: "Sport choisi", sport: "Course", changeSport: "Changer", today: "Séance du jour",
      workout: "Fractionné tempo", workoutMeta: "42 min · 3 blocs", block: "Principal · 26 min", start: "Démarrer",
      readiness: "Forme", recovery: "Récupération", notConnected: "Non connecté", connectSource: "Connecter une source",
      week: "Cette semaine", weekMeta: "3 séances sur 5"
    }
  },
  map: {
    eyebrow: "Carte d'intelligence sportive",
    title: "Là où vous vous entraînez compte.",
    body: "Trouvez pistes, terrains, piscines et parcours près de vous, filtrés par sport et par niveau.",
    search: "Chercher lieux, villes, parcours",
    filters: ["Tous", "Master", "Secret", "Débutant"],
    kinds: {
      standard: { name: "Spot standard", text: "Lieux proposés par la communauté, ouverts à tous." },
      master: { name: "Spot master", text: "Certifié par vérification — impossible à autodéclarer." },
      secret: { name: "Spot secret", text: "Partagé en privé. L'emplacement exact reste protégé." }
    },
    sheet: { title: "Piste des quais", meta: "Course · Standard · Débutant", route: "Itinéraire", distance: "à 1,2 km" },
    nearMe: "Autour de moi"
  },
  nutrition: {
    eyebrow: "Nutrition",
    title: "Bien manger, c'est s'entraîner.",
    body: "Choisissez un objectif et la nutrition suit votre sport, votre profil et votre journée — avec de vraies données alimentaires.",
    goals: [
      { label: "Prendre", text: "Prendre de la masse avec assez de protéines et d'énergie." },
      { label: "Perdre", text: "Perdre du poids en gardant la performance." },
      { label: "Endurance", text: "De l'énergie pour les séances longues et la récupération." },
      { label: "Énergie", text: "Une énergie stable pour l'entraînement et la journée." }
    ],
    sources: "Données alimentaires USDA, Open Food Facts et PortFIR.",
    screen: {
      title: "Nutrition", goal: "Objectif · Endurance", kcal: "kcal visées", protein: "Protéines", carbs: "Glucides", fat: "Lipides",
      meals: ["Petit-déjeuner · avoine, yaourt, fruits rouges", "Déjeuner · riz, poulet, légumes", "Après la séance · boisson de récupération"],
      hydration: "Hydratation"
    }
  },
  intelligence: {
    eyebrow: "Intelligence",
    title: "Six signaux. Une réponse.",
    body: "La couche d'intelligence lit ce que vous avez connecté, montre son raisonnement et propose une action — avec un niveau de confiance honnête.",
    inputs: ["Sport", "Entraînement", "Récupération", "Nutrition", "Lieu", "Contexte"],
    outputLabel: "Votre prochaine action",
    outputTitle: "Gardez le tempo, retirez une répétition.",
    outputBody: "La charge a augmenté cette semaine et aucun signal de récupération n'existe, donc le plan réduit le volume au lieu de deviner.",
    confidence: "Confiance · Moyenne",
    footnote: "Les recommandations n'utilisent que les données que vous choisissez de partager. Jamais de diagnostic."
  },
  ecosystem: {
    eyebrow: "Écosystème",
    title: "Connectez ce que vous utilisez déjà.",
    body: "Votre montre, votre téléphone et vos apps d'entraînement alimentent une seule vue. Chaque connexion indique exactement où elle en est.",
    status: { live: "Disponible", android: "App Android", development: "En développement", planned: "Prévu" },
    coreLabel: "Intelligence FitConnect"
  },
  ascend: {
    eyebrow: "Ascend",
    title: "Un progrès visible.",
    body: "Chaque séance terminée vous fait monter. Ascend transforme votre historique en étapes et en prochain objectif.",
    milestones: [
      { title: "Première séance", meta: "Votre point de départ" },
      { title: "Semaine complète", meta: "Régularité" },
      { title: "Record personnel", meta: "Progression" },
      { title: "Prochain objectif", meta: "Fixé par votre plan" }
    ],
    next: "Prochain objectif",
    achievements: "Succès"
  },
  coach: {
    eyebrow: "Coach",
    title: "L'expertise, connectée.",
    body: "La technologie ne remplace pas un coach — elle lui donne du contexte. Coach est une option premium, et vous décidez de ce qu'un coach peut voir.",
    points: [
      "Chaque connexion avec un coach nécessite votre accord.",
      "Partage par domaine : entraînement, récupération, performance, nutrition, notes.",
      "L'accès du coach prend fin avec son abonnement."
    ],
    badge: "Option premium",
    athlete: "Athlète",
    coach: "Coach",
    scopes: { training: "Entraînement", recovery: "Récupération", performance: "Performance", nutrition: "Nutrition", notes: "Notes" },
    shared: "Partagé",
    private: "Privé"
  },
  devices: {
    eyebrow: "Partout où vous vous entraînez",
    title: "Une expérience. Tous les écrans.",
    body: "Changez d'écran et voyez comment tout s'assemble.",
    tablist: "Choisir un écran",
    tabs: { feed: "Feed", map: "Carte", train: "S'entraîner", ascend: "Ascend", nutrition: "Nutrition" },
    platforms: "Web et Android aujourd'hui · Wear OS et iOS en développement"
  },
  world: {
    eyebrow: "Votre monde du sport",
    title: "Tant de sports. Un seul monde.",
    body: "Coureurs et boxeurs, haltérophiles et nageurs — un système qui s'adapte au sport que vous pratiquez vraiment.",
    pause: "Mettre l'animation en pause",
    play: "Relancer l'animation"
  },
  final: {
    line1: "Votre entraînement,",
    line2: "enfin connecté.",
    sub: "Commencez par votre sport. Tout le reste se connecte à partir de là.",
    ctaPrimary: "Commencer le parcours",
    ctaSecondary: "Découvrir FitConnect"
  },
  footer: {
    tagline: "Connecter. S'entraîner. Performer.",
    product: "Produit", sports: "Sports", company: "Entreprise", legal: "Mentions",
    links: {
      feed: "Feed", train: "S'entraîner", map: "Carte", nutrition: "Nutrition", pricing: "Tarifs", programs: "Programmes",
      coaches: "Trouver un coach", methodology: "Méthodologie", investors: "Investisseurs", privacy: "Confidentialité",
      terms: "Conditions", signIn: "Se connecter"
    },
    rights: "Tous droits réservés."
  }
};
