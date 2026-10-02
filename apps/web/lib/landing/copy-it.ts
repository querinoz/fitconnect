import type { LandingZenithCopy } from "./copy-types";

export const landingZenithIt: LandingZenithCopy = {
  meta: { preview: "Anteprima del prodotto", example: "Dati di esempio", concept: "Visualizzazione concettuale", skipToContent: "Vai al contenuto", languageMenu: "Cambia lingua", selectLanguage: "Seleziona lingua" },
  nav: {
    label: "Principale", home: "Home FitConnect", product: "Prodotto", sports: "Sport", intelligence: "Intelligenza",
    ecosystem: "Ecosistema", signIn: "Accedi", getStarted: "Inizia", openMenu: "Apri menu", closeMenu: "Chiudi menu"
  },
  hero: {
    eyebrow: "FitConnect™ Zenith",
    tagline: "Un'app per tutto l'atleta",
    line1: "Ogni segnale.",
    line2: "Una prossima mossa.",
    sub: "Allenamento, recupero, nutrizione e i luoghi dove ti alleni — connessi in un'app che ti dice cosa fare dopo.",
    ctaPrimary: "Inizia",
    ctaSecondary: "Scopri come funziona",
    chips: ["Profilo sportivo", "Sessione di oggi", "Fonte di recupero"],
    scroll: "Scorri"
  },
  sports: {
    eyebrow: "Un'app. Ogni sport.",
    title: ["Una piattaforma.", "Ogni sport.", "La tua progressione."],
    body: "Ogni sport ha i suoi tipi di sessione, metriche, strategia di progressione e profilo nutrizionale — una giornata di forza non viene mai trattata come un lungo.",
    registry: "{count} profili sportivi",
    chapterLabel: "Capitolo",
    chapters: {
      run: { word: "Corri", sport: "Corsa", line: "Lento, tempo, ripetute, lunghi — al ritmo del piano." },
      ride: { word: "Pedala", sport: "Ciclismo", line: "Salite, uscite e percorsi, letti come allenamento." },
      football: { word: "Calcia", sport: "Calcio", line: "Carico partita e allenamenti nella stessa settimana." },
      court: { word: "Salta", sport: "Basket", line: "Potenza, condizione e recupero tra le partite." },
      tennis: { word: "Servi", sport: "Tennis", line: "Sessioni in campo bilanciate con la forza." },
      swim: { word: "Nuota", sport: "Nuoto", line: "Serie, distanza e ritmo in acqua." },
      row: { word: "Rema", sport: "Canottaggio", line: "Fondo, pezzi e remoergometro." },
      fight: { word: "Combatti", sport: "Boxe", line: "Round, tecnica e fasi di preparazione." },
      lift: { word: "Solleva", sport: "Forza", line: "Blocchi, progressioni e scarichi." },
      mtb: { word: "Scendi", sport: "Mountain bike", line: "Sentieri, tecnica e discese, registrati come allenamento." },
      bjj: { word: "Lotta", sport: "Jiu-jitsu brasiliano", line: "Round, posizioni e tecnica, un camp alla volta." }
    }
  },
  journey: {
    arc: ["Un atleta", "Molti sport", "Un'intelligenza", "Un ecosistema", "FitConnect™"],
    index: "Un atleta, capitolo dopo capitolo"
  },
  feed: {
    eyebrow: "Feed",
    title: "Guarda cosa conta adesso.",
    body: "Il tuo feed si apre con una prossima azione chiara dal piano di oggi — poi le persone e le sessioni che segui.",
    points: [
      "La prossima azione arriva direttamente dal piano di oggi.",
      "Storie e post degli atleti che segui.",
      "Quando qualcosa non è ancora disponibile, lo dice."
    ],
    screen: {
      title: "Feed", stories: "Storie", addStory: "Aggiungi", you: "Tu", nextAction: "La tua prossima azione",
      workout: "Corsa a tempo", workoutMeta: "Corsa · 42 min · Costruzione", start: "Inizia allenamento",
      postTitle: "Tu", postMeta: "Sessione del mattino", postBody: "Tempo completato. Ultimo blocco più veloce del primo."
    }
  },
  recovery: {
    eyebrow: "Prontezza e recupero",
    title: "I tuoi dati diventano una decisione.",
    body: "FitConnect trasforma i segnali che colleghi in una lettura di prontezza — e cambia il piano di oggi quando serve.",
    steps: [
      { label: "Dati", text: "Sonno, frequenza cardiaca e carico dalle fonti che colleghi." },
      { label: "Interpretazione", text: "La prontezza si calcola solo quando c'è un segnale reale." },
      { label: "Azione", text: "La sessione di oggi si adatta — o spiega chiaramente perché no." }
    ],
    ringLabel: "Prontezza",
    connected: "Fonte collegata",
    notConnected: "Non collegato",
    notConnectedBody: "Nessuna fonte, nessun valore. FitConnect non indovina mai il tuo recupero.",
    footnote: "FitConnect supporta le decisioni di allenamento. Non è un dispositivo medico e non fa diagnosi."
  },
  train: {
    eyebrow: "Allenati",
    title: "Il tuo centro di comando.",
    body: "Scegli lo sport, apri la sessione di oggi e parti. Prontezza, recupero e la tua settimana a colpo d'occhio.",
    points: [
      "Sessioni guidate con i blocchi del tuo sport.",
      "Prontezza e recupero accanto al pulsante di avvio.",
      "La tua settimana, sessione dopo sessione."
    ],
    blocks: [{ label: "Riscaldamento", meta: "8 min" }, { label: "Principale", meta: "26 min" }, { label: "Defaticamento", meta: "8 min" }],
    screen: {
      title: "Allenati", selectedSport: "Sport scelto", sport: "Corsa", changeSport: "Cambia", today: "Allenamento di oggi",
      workout: "Ripetute a tempo", workoutMeta: "42 min · 3 blocchi", block: "Principale · 26 min", start: "Inizia allenamento",
      readiness: "Prontezza", recovery: "Recupero", notConnected: "Non collegato", connectSource: "Collega una fonte",
      week: "Questa settimana", weekMeta: "3 di 5 sessioni"
    }
  },
  map: {
    eyebrow: "Mappa di intelligenza sportiva",
    title: "Dove ti alleni conta.",
    body: "Trova piste, campi, piscine e percorsi vicino a te, filtrati per sport e livello.",
    search: "Cerca luoghi, città, percorsi",
    filters: ["Tutti", "Master", "Segreto", "Principiante"],
    kinds: {
      standard: { name: "Spot standard", text: "Luoghi segnalati dalla community, aperti a tutti." },
      master: { name: "Spot master", text: "Certificato tramite verifica — non si può autodichiarare." },
      secret: { name: "Spot segreto", text: "Condiviso in privato. La posizione esatta resta protetta." }
    },
    sheet: { title: "Pista sul fiume", meta: "Corsa · Standard · Principiante", route: "Percorso", distance: "a 1,2 km" },
    nearMe: "Vicino a me"
  },
  nutrition: {
    eyebrow: "Nutrizione",
    title: "Mangiare è allenamento.",
    body: "Scegli un obiettivo e la nutrizione segue il tuo sport, il tuo profilo e la tua giornata — con dati alimentari reali.",
    goals: [
      { label: "Massa", text: "Aumentare la massa con proteine ed energia sufficienti." },
      { label: "Peso", text: "Perdere peso mantenendo la prestazione." },
      { label: "Resistenza", text: "Energia per sessioni lunghe e recupero." },
      { label: "Energia", text: "Energia stabile per l'allenamento e la giornata." }
    ],
    sources: "Dati alimentari da USDA, Open Food Facts e PortFIR.",
    screen: {
      title: "Nutrizione", goal: "Obiettivo · Resistenza", kcal: "kcal obiettivo", protein: "Proteine", carbs: "Carboidrati", fat: "Grassi",
      meals: ["Colazione · avena, yogurt, frutti di bosco", "Pranzo · riso, pollo, verdure", "Post-allenamento · frullato di recupero"],
      hydration: "Idratazione"
    }
  },
  intelligence: {
    eyebrow: "Intelligenza",
    title: "Sei segnali. Una risposta.",
    body: "Il livello di intelligenza legge ciò che hai collegato, mostra il ragionamento e suggerisce un'azione — con un livello di confidenza onesto.",
    inputs: ["Sport", "Allenamento", "Recupero", "Nutrizione", "Luogo", "Contesto"],
    outputLabel: "La tua prossima mossa",
    outputTitle: "Mantieni il ritmo, togli una ripetuta.",
    outputBody: "Il carico è salito questa settimana e non c'è un segnale di recupero, quindi il piano riduce il volume invece di indovinare.",
    confidence: "Confidenza · Media",
    footnote: "Le raccomandazioni usano solo i dati che scegli di condividere. Mai diagnosi."
  },
  ecosystem: {
    eyebrow: "Ecosistema",
    title: "Collega ciò che usi già.",
    body: "Orologio, telefono e app di allenamento compongono un unico quadro. Ogni collegamento mostra esattamente a che punto è.",
    status: { live: "Disponibile", android: "App Android", development: "In sviluppo", planned: "Previsto" },
    coreLabel: "Intelligenza FitConnect"
  },
  ascend: {
    eyebrow: "Ascend",
    title: "Progressi che si vedono.",
    body: "Ogni sessione completata ti fa salire. Ascend trasforma il tuo storico in traguardi e nel prossimo obiettivo.",
    milestones: [
      { title: "Prima sessione", meta: "Il tuo punto di partenza" },
      { title: "Settimana completa", meta: "Costanza" },
      { title: "Record personale", meta: "Progressione" },
      { title: "Prossimo obiettivo", meta: "Dal tuo piano" }
    ],
    next: "Prossimo obiettivo",
    achievements: "Traguardi"
  },
  coach: {
    eyebrow: "Coach",
    title: "Competenza, connessa.",
    body: "La tecnologia non sostituisce un coach — gli dà contesto. Coach è un upgrade premium opzionale e sei tu a decidere cosa può vedere un coach.",
    points: [
      "Ogni collegamento con un coach richiede la tua approvazione.",
      "Condividi per ambito: allenamento, recupero, prestazione, nutrizione, note.",
      "L'accesso del coach termina quando termina il suo piano."
    ],
    badge: "Upgrade premium",
    athlete: "Atleta",
    coach: "Coach",
    scopes: { training: "Allenamento", recovery: "Recupero", performance: "Prestazione", nutrition: "Nutrizione", notes: "Note" },
    shared: "Condiviso",
    private: "Privato"
  },
  devices: {
    eyebrow: "Ovunque ti alleni",
    title: "Un'esperienza. Ogni schermo.",
    body: "Cambia schermata e guarda come si incastrano i pezzi.",
    tablist: "Scegli una schermata",
    tabs: { feed: "Feed", map: "Mappa", train: "Allenati", ascend: "Ascend", nutrition: "Nutrizione" },
    platforms: "Web e Android oggi · Wear OS e iOS in sviluppo"
  },
  world: {
    eyebrow: "Il tuo mondo dello sport",
    title: "Tanti sport. Un solo mondo.",
    body: "Runner e fighter, pesisti e nuotatori — un sistema che si adatta allo sport che pratichi davvero.",
    pause: "Metti in pausa l'animazione",
    play: "Riprendi l'animazione"
  },
  final: {
    line1: "Il tuo allenamento,",
    line2: "finalmente connesso.",
    sub: "Parti dal tuo sport. Tutto il resto si collega da lì.",
    ctaPrimary: "Inizia il percorso",
    ctaSecondary: "Esplora FitConnect"
  },
  footer: {
    tagline: "Connetti. Allenati. Rendi.",
    product: "Prodotto", sports: "Sport", company: "Azienda", legal: "Legale",
    links: {
      feed: "Feed", train: "Allenati", map: "Mappa", nutrition: "Nutrizione", pricing: "Prezzi", programs: "Programmi",
      coaches: "Trova un coach", methodology: "Metodologia", investors: "Investitori", privacy: "Privacy",
      terms: "Termini", signIn: "Accedi"
    },
    rights: "Tutti i diritti riservati."
  }
};
