import type { LandingZenithCopy } from "./copy-types";

export const landingZenithDe: LandingZenithCopy = {
  meta: { preview: "Produktvorschau", example: "Beispieldaten", concept: "Konzeptdarstellung", skipToContent: "Zum Inhalt springen", languageMenu: "Sprache ändern", selectLanguage: "Sprache wählen" },
  nav: {
    label: "Haupt", home: "FitConnect Startseite", product: "Produkt", sports: "Sportarten", intelligence: "Intelligenz",
    ecosystem: "Ökosystem", signIn: "Anmelden", getStarted: "Loslegen", openMenu: "Menü öffnen", closeMenu: "Menü schließen"
  },
  hero: {
    eyebrow: "FitConnect™ Zenith",
    tagline: "Eine App für den ganzen Athleten",
    line1: "Jedes Signal.",
    line2: "Ein nächster Schritt.",
    sub: "Training, Erholung, Ernährung und die Orte, an denen du trainierst — verbunden in einer App, die dir sagt, was als Nächstes zu tun ist.",
    ctaPrimary: "Loslegen",
    ctaSecondary: "So funktioniert es",
    chips: ["Sportprofil", "Heutige Einheit", "Erholungsquelle"],
    scroll: "Scrollen"
  },
  sports: {
    eyebrow: "Eine App. Jede Sportart.",
    title: ["Eine Plattform.", "Jede Sportart.", "Dein Fortschritt."],
    body: "Jede Sportart hat eigene Einheitentypen, Kennzahlen, Progressionsstrategie und ein Ernährungsprofil — ein Krafttag wird nie wie ein langer Lauf behandelt.",
    registry: "{count} Sportprofile",
    chapterLabel: "Kapitel",
    chapters: {
      run: { word: "Laufen", sport: "Laufen", line: "Locker, Tempo, Intervalle, lange Läufe — im Takt des Plans." },
      ride: { word: "Fahren", sport: "Radsport", line: "Anstiege, Ausfahrten und Routen, als Training gelesen." },
      football: { word: "Schießen", sport: "Fußball", line: "Spielbelastung und Training in einer Woche." },
      court: { word: "Steigen", sport: "Basketball", line: "Kraft, Kondition und Erholung zwischen den Spielen." },
      tennis: { word: "Aufschlag", sport: "Tennis", line: "Platzeinheiten im Gleichgewicht mit Kraft." },
      swim: { word: "Schwimmen", sport: "Schwimmen", line: "Serien, Distanz und Rhythmus im Wasser." },
      row: { word: "Rudern", sport: "Rudern", line: "Grundlage, Belastungsstücke und Ergometer." },
      fight: { word: "Kämpfen", sport: "Boxen", line: "Runden, Technik und Camp-Phasen." },
      lift: { word: "Heben", sport: "Kraft", line: "Blöcke, Progressionen und Deloads." },
      mtb: { word: "Abfahrt", sport: "Mountainbiken", line: "Trails, Technik und Abfahrten, als Training erfasst." },
      bjj: { word: "Rollen", sport: "Brazilian Jiu-Jitsu", line: "Runden, Positionen und Technik, Camp für Camp." }
    }
  },
  journey: {
    arc: ["Ein Athlet", "Viele Sportarten", "Eine Intelligenz", "Ein Ökosystem", "FitConnect™"],
    index: "Ein Athlet, Kapitel für Kapitel"
  },
  feed: {
    eyebrow: "Feed",
    title: "Sieh, was als Nächstes zählt.",
    body: "Dein Feed beginnt mit einer klaren nächsten Aktion aus dem heutigen Plan — danach die Menschen und Einheiten, denen du folgst.",
    points: [
      "Deine nächste Aktion kommt direkt aus dem heutigen Plan.",
      "Stories und Beiträge der Athleten, denen du folgst.",
      "Wenn etwas noch nicht verfügbar ist, steht es da."
    ],
    screen: {
      title: "Feed", stories: "Stories", addStory: "Hinzufügen", you: "Du", nextAction: "Deine nächste Aktion",
      workout: "Tempolauf", workoutMeta: "Laufen · 42 Min · Aufbau", start: "Training starten",
      postTitle: "Du", postMeta: "Morgeneinheit", postBody: "Tempolauf geschafft. Letzter Block schneller als der erste."
    }
  },
  recovery: {
    eyebrow: "Bereitschaft & Erholung",
    title: "Aus Daten wird eine Entscheidung.",
    body: "FitConnect macht aus den Signalen, die du verbindest, eine Bereitschaftseinschätzung — und passt den heutigen Plan an, wenn es nötig ist.",
    steps: [
      { label: "Daten", text: "Schlaf, Herzfrequenz und Belastung aus den Quellen, die du verbindest." },
      { label: "Deutung", text: "Bereitschaft wird nur berechnet, wenn ein echtes Signal vorliegt." },
      { label: "Aktion", text: "Die heutige Einheit passt sich an — oder sagt klar, warum nicht." }
    ],
    ringLabel: "Bereitschaft",
    connected: "Quelle verbunden",
    notConnected: "Nicht verbunden",
    notConnectedBody: "Keine Quelle, kein Wert. FitConnect rät deine Erholung nie.",
    footnote: "FitConnect unterstützt Trainingsentscheidungen. Es ist kein Medizinprodukt und stellt keine Diagnosen."
  },
  train: {
    eyebrow: "Training",
    title: "Deine Kommandozentrale.",
    body: "Sportart wählen, heutige Einheit öffnen, starten. Bereitschaft, Erholung und deine Woche auf einen Blick.",
    points: [
      "Geführte Einheiten aus den Blöcken deiner Sportart.",
      "Bereitschaft und Erholung direkt neben dem Start-Button.",
      "Deine Woche, Einheit für Einheit."
    ],
    blocks: [{ label: "Aufwärmen", meta: "8 Min" }, { label: "Hauptteil", meta: "26 Min" }, { label: "Cool-down", meta: "8 Min" }],
    screen: {
      title: "Training", selectedSport: "Gewählte Sportart", sport: "Laufen", changeSport: "Ändern", today: "Heutiges Training",
      workout: "Tempo-Intervalle", workoutMeta: "42 Min · 3 Blöcke", block: "Hauptteil · 26 Min", start: "Training starten",
      readiness: "Bereitschaft", recovery: "Erholung", notConnected: "Nicht verbunden", connectSource: "Quelle verbinden",
      week: "Diese Woche", weekMeta: "3 von 5 Einheiten"
    }
  },
  map: {
    eyebrow: "Sports Intelligence Map",
    title: "Wo du trainierst, zählt.",
    body: "Finde Bahnen, Plätze, Becken und Routen in deiner Nähe, gefiltert nach Sportart und Niveau.",
    search: "Orte, Städte, Routen suchen",
    filters: ["Alle", "Master", "Geheim", "Einsteiger"],
    kinds: {
      standard: { name: "Standard-Spot", text: "Von der Community gelistet, offen für alle." },
      master: { name: "Master-Spot", text: "Durch Prüfung zertifiziert — nicht selbst erklärbar." },
      secret: { name: "Geheimer Spot", text: "Privat geteilt. Der genaue Ort bleibt geschützt." }
    },
    sheet: { title: "Flussbahn", meta: "Laufen · Standard · Einsteiger", route: "Route", distance: "1,2 km entfernt" },
    nearMe: "In meiner Nähe"
  },
  nutrition: {
    eyebrow: "Ernährung",
    title: "Essen ist auch Training.",
    body: "Wähle ein Ziel, und die Ernährung folgt deiner Sportart, deinem Profil und deinem Tag — mit echten Lebensmitteldaten.",
    goals: [
      { label: "Aufbauen", text: "Masse aufbauen mit genug Protein und Energie." },
      { label: "Abnehmen", text: "Gewicht verlieren und Leistung halten." },
      { label: "Ausdauer", text: "Energie für lange Einheiten und Erholung." },
      { label: "Energie", text: "Stabile Energie für Training und Alltag." }
    ],
    sources: "Lebensmitteldaten von USDA, Open Food Facts und PortFIR.",
    screen: {
      title: "Ernährung", goal: "Ziel · Ausdauer", kcal: "kcal Ziel", protein: "Protein", carbs: "Kohlenhydrate", fat: "Fett",
      meals: ["Frühstück · Hafer, Joghurt, Beeren", "Mittag · Reis, Hähnchen, Gemüse", "Nach dem Training · Recovery-Shake"],
      hydration: "Flüssigkeit"
    }
  },
  intelligence: {
    eyebrow: "Intelligenz",
    title: "Sechs Signale. Eine Antwort.",
    body: "Die Intelligenzschicht liest, was du verbunden hast, zeigt ihre Begründung und schlägt eine Aktion vor — mit ehrlicher Zuverlässigkeit.",
    inputs: ["Sport", "Training", "Erholung", "Ernährung", "Ort", "Kontext"],
    outputLabel: "Dein nächster Schritt",
    outputTitle: "Tempo halten, ein Intervall streichen.",
    outputBody: "Die Belastung ist diese Woche gestiegen und es gibt kein Erholungssignal — also reduziert der Plan das Volumen, statt zu raten.",
    confidence: "Zuverlässigkeit · Mittel",
    footnote: "Empfehlungen nutzen nur die Daten, die du teilen willst. Niemals Diagnosen."
  },
  ecosystem: {
    eyebrow: "Ökosystem",
    title: "Verbinde, was du schon nutzt.",
    body: "Uhr, Handy und Trainings-Apps ergeben ein Gesamtbild. Jede Verbindung zeigt genau, wo sie steht.",
    status: { live: "Verfügbar", android: "Android-App", development: "In Entwicklung", planned: "Geplant" },
    coreLabel: "FitConnect Intelligenz"
  },
  ascend: {
    eyebrow: "Ascend",
    title: "Fortschritt, den du siehst.",
    body: "Jede abgeschlossene Einheit bringt dich nach oben. Ascend macht aus deinem Verlauf Meilensteine und dein nächstes Ziel.",
    milestones: [
      { title: "Erste Einheit", meta: "Deine Basis" },
      { title: "Woche geschafft", meta: "Konstanz" },
      { title: "Persönliche Bestzeit", meta: "Progression" },
      { title: "Nächstes Ziel", meta: "Aus deinem Plan" }
    ],
    next: "Nächstes Ziel",
    achievements: "Erfolge"
  },
  coach: {
    eyebrow: "Coach",
    title: "Expertise, verbunden.",
    body: "Technik ersetzt keinen Coach — sie gibt ihm Kontext. Coach ist ein optionales Premium-Upgrade, und du entscheidest, was ein Coach sehen darf.",
    points: [
      "Jede Coach-Verbindung braucht deine Zustimmung.",
      "Teilen nach Bereich: Training, Erholung, Leistung, Ernährung, Notizen.",
      "Der Coach-Zugang endet mit dem Coach-Abo."
    ],
    badge: "Premium-Upgrade",
    athlete: "Athlet",
    coach: "Coach",
    scopes: { training: "Training", recovery: "Erholung", performance: "Leistung", nutrition: "Ernährung", notes: "Notizen" },
    shared: "Geteilt",
    private: "Privat"
  },
  devices: {
    eyebrow: "Überall, wo du trainierst",
    title: "Ein Erlebnis. Jeder Bildschirm.",
    body: "Wechsle den Bildschirm und sieh, wie alles zusammenpasst.",
    tablist: "Bildschirm wählen",
    tabs: { feed: "Feed", map: "Karte", train: "Training", ascend: "Ascend", nutrition: "Ernährung" },
    platforms: "Web und Android heute · Wear OS und iOS in Entwicklung"
  },
  world: {
    eyebrow: "Deine Welt des Sports",
    title: "Viele Sportarten. Eine Welt.",
    body: "Läufer und Kämpfer, Heber und Schwimmer — ein System, das sich an deinen tatsächlichen Sport anpasst.",
    pause: "Animation pausieren",
    play: "Animation fortsetzen"
  },
  final: {
    line1: "Dein Training,",
    line2: "endlich verbunden.",
    sub: "Starte mit deiner Sportart. Alles andere verbindet sich von dort aus.",
    ctaPrimary: "Deine Reise starten",
    ctaSecondary: "FitConnect entdecken"
  },
  footer: {
    tagline: "Verbinden. Trainieren. Leisten.",
    product: "Produkt", sports: "Sportarten", company: "Unternehmen", legal: "Rechtliches",
    links: {
      feed: "Feed", train: "Training", map: "Karte", nutrition: "Ernährung", pricing: "Preise", programs: "Programme",
      coaches: "Coach finden", methodology: "Methodik", investors: "Investoren", privacy: "Datenschutz",
      terms: "AGB", signIn: "Anmelden"
    },
    rights: "Alle Rechte vorbehalten."
  }
};
