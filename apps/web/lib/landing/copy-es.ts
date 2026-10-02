import type { LandingZenithCopy } from "./copy-types";

export const landingZenithEs: LandingZenithCopy = {
  meta: { preview: "Vista previa del producto", example: "Datos de ejemplo", concept: "Visualización conceptual", skipToContent: "Saltar al contenido", languageMenu: "Cambiar idioma", selectLanguage: "Seleccionar idioma" },
  nav: {
    label: "Principal", home: "Inicio de FitConnect", product: "Producto", sports: "Deportes", intelligence: "Inteligencia",
    ecosystem: "Ecosistema", signIn: "Entrar", getStarted: "Empezar", openMenu: "Abrir menú", closeMenu: "Cerrar menú"
  },
  hero: {
    eyebrow: "FitConnect™ Zenith",
    tagline: "Una app para el atleta completo",
    line1: "Cada señal.",
    line2: "Un siguiente paso.",
    sub: "Entrenamiento, recuperación, nutrición y los lugares donde entrenas — conectados en una app que te dice qué hacer a continuación.",
    ctaPrimary: "Empezar",
    ctaSecondary: "Ver cómo funciona",
    chips: ["Perfil deportivo", "Sesión de hoy", "Fuente de recuperación"],
    scroll: "Desliza"
  },
  sports: {
    eyebrow: "Una app. Todos los deportes.",
    title: ["Una plataforma.", "Todos los deportes.", "Tu progresión."],
    body: "Cada deporte tiene sus propios tipos de sesión, métricas, estrategia de progresión y perfil nutricional — un día de fuerza nunca se trata como una tirada larga.",
    registry: "{count} perfiles deportivos",
    chapterLabel: "Capítulo",
    chapters: {
      run: { word: "Corre", sport: "Running", line: "Suave, tempo, series, tiradas largas — al ritmo del plan." },
      ride: { word: "Rueda", sport: "Ciclismo", line: "Subidas, salidas y rutas, leídas como entrenamiento." },
      football: { word: "Chuta", sport: "Fútbol", line: "Carga de partido y entrenos en la misma semana." },
      court: { word: "Salta", sport: "Baloncesto", line: "Potencia, condición y recuperación entre partidos." },
      tennis: { word: "Saca", sport: "Tenis", line: "Sesiones de pista equilibradas con fuerza." },
      swim: { word: "Nada", sport: "Natación", line: "Series, distancia y ritmo en el agua." },
      row: { word: "Rema", sport: "Remo", line: "Ritmo continuo, piezas y ergómetro." },
      fight: { word: "Pelea", sport: "Boxeo", line: "Asaltos, técnica y fases de campamento." },
      lift: { word: "Levanta", sport: "Fuerza", line: "Bloques, progresiones y descargas." },
      mtb: { word: "Baja", sport: "Bicicleta de montaña", line: "Senderos, técnica y descensos, registrados como entrenamiento." },
      bjj: { word: "Rueda", sport: "Jiu-jitsu brasileño", line: "Asaltos, posiciones y técnica, campamento a campamento." }
    }
  },
  journey: {
    arc: ["Un atleta", "Muchos deportes", "Una inteligencia", "Un ecosistema", "FitConnect™"],
    index: "Un atleta, capítulo a capítulo"
  },
  feed: {
    eyebrow: "Feed",
    title: "Mira lo que importa ahora.",
    body: "Tu feed abre con una próxima acción clara del plan de hoy — y después las personas y sesiones que sigues.",
    points: [
      "Tu próxima acción sale directamente del plan de hoy.",
      "Historias y publicaciones de los atletas que sigues.",
      "Cuando algo aún no está disponible, lo dice."
    ],
    screen: {
      title: "Feed", stories: "Historias", addStory: "Añadir", you: "Tú", nextAction: "Tu próxima acción",
      workout: "Rodaje tempo", workoutMeta: "Running · 42 min · Construcción", start: "Empezar entreno",
      postTitle: "Tú", postMeta: "Sesión de la mañana", postBody: "Tempo hecho. Último bloque más rápido que el primero."
    }
  },
  recovery: {
    eyebrow: "Preparación y recuperación",
    title: "Tus datos se convierten en una decisión.",
    body: "FitConnect convierte las señales que conectas en una lectura de preparación — y cambia el plan de hoy cuando toca.",
    steps: [
      { label: "Datos", text: "Sueño, frecuencia cardíaca y carga de las fuentes que conectas." },
      { label: "Interpretación", text: "La preparación solo se calcula cuando hay una señal real." },
      { label: "Acción", text: "La sesión de hoy se adapta — o explica claramente por qué no." }
    ],
    ringLabel: "Preparación",
    connected: "Fuente conectada",
    notConnected: "No conectado",
    notConnectedBody: "Sin fuente, no hay valor. FitConnect nunca adivina tu recuperación.",
    footnote: "FitConnect apoya decisiones de entrenamiento. No es un dispositivo médico y no diagnostica."
  },
  train: {
    eyebrow: "Entrenar",
    title: "Tu centro de mando.",
    body: "Elige tu deporte, abre la sesión de hoy y empieza. Preparación, recuperación y tu semana, de un vistazo.",
    points: [
      "Sesiones guiadas con los bloques de tu deporte.",
      "Preparación y recuperación junto al botón de inicio.",
      "Tu semana, sesión a sesión."
    ],
    blocks: [{ label: "Calentamiento", meta: "8 min" }, { label: "Principal", meta: "26 min" }, { label: "Vuelta a la calma", meta: "8 min" }],
    screen: {
      title: "Entrenar", selectedSport: "Deporte elegido", sport: "Running", changeSport: "Cambiar", today: "Entreno de hoy",
      workout: "Series tempo", workoutMeta: "42 min · 3 bloques", block: "Principal · 26 min", start: "Empezar entreno",
      readiness: "Preparación", recovery: "Recuperación", notConnected: "No conectado", connectSource: "Conectar una fuente",
      week: "Esta semana", weekMeta: "3 de 5 sesiones"
    }
  },
  map: {
    eyebrow: "Mapa de inteligencia deportiva",
    title: "Dónde entrenas importa.",
    body: "Encuentra pistas, canchas, piscinas y rutas cerca de ti, filtradas por deporte y nivel.",
    search: "Buscar lugares, ciudades, rutas",
    filters: ["Todos", "Master", "Secreto", "Principiante"],
    kinds: {
      standard: { name: "Lugar estándar", text: "Lugares propuestos por la comunidad, abiertos a todos." },
      master: { name: "Lugar master", text: "Certificado por verificación — no se puede autodeclarar." },
      secret: { name: "Lugar secreto", text: "Compartido en privado. La ubicación exacta queda protegida." }
    },
    sheet: { title: "Pista del río", meta: "Running · Estándar · Principiante", route: "Ruta", distance: "a 1,2 km" },
    nearMe: "Cerca de mí"
  },
  nutrition: {
    eyebrow: "Nutrición",
    title: "Comer también es entrenar.",
    body: "Elige un objetivo y la nutrición sigue a tu deporte, tu perfil y tu día — con datos de alimentos reales.",
    goals: [
      { label: "Ganar", text: "Ganar masa con proteína y energía suficientes." },
      { label: "Perder", text: "Perder peso manteniendo el rendimiento." },
      { label: "Resistencia", text: "Energía para sesiones largas y recuperación." },
      { label: "Energía", text: "Energía estable para entrenar y para el día." }
    ],
    sources: "Datos de alimentos de USDA, Open Food Facts y PortFIR.",
    screen: {
      title: "Nutrición", goal: "Objetivo · Resistencia", kcal: "kcal objetivo", protein: "Proteína", carbs: "Hidratos", fat: "Grasa",
      meals: ["Desayuno · avena, yogur, frutos rojos", "Comida · arroz, pollo, verduras", "Post-entreno · batido de recuperación"],
      hydration: "Hidratación"
    }
  },
  intelligence: {
    eyebrow: "Inteligencia",
    title: "Seis señales. Una respuesta.",
    body: "La capa de inteligencia lee lo que has conectado, muestra su razonamiento y sugiere una acción — con un nivel de confianza honesto.",
    inputs: ["Deporte", "Entreno", "Recuperación", "Nutrición", "Lugar", "Contexto"],
    outputLabel: "Tu siguiente paso",
    outputTitle: "Mantén el tempo, quita una serie.",
    outputBody: "La carga ha subido esta semana y no hay señal de recuperación, así que el plan reduce volumen en lugar de adivinar.",
    confidence: "Confianza · Media",
    footnote: "Las recomendaciones solo usan los datos que decides compartir. Nunca diagnostican."
  },
  ecosystem: {
    eyebrow: "Ecosistema",
    title: "Conecta lo que ya usas.",
    body: "Tu reloj, tu móvil y tus apps de entrenamiento alimentan una sola imagen. Cada conexión muestra exactamente en qué punto está.",
    status: { live: "Disponible", android: "App Android", development: "En desarrollo", planned: "Previsto" },
    coreLabel: "Inteligencia FitConnect"
  },
  ascend: {
    eyebrow: "Ascend",
    title: "Progreso que se ve.",
    body: "Cada sesión completada te hace subir. Ascend convierte tu historial en hitos y en tu próximo objetivo.",
    milestones: [
      { title: "Primera sesión", meta: "Tu punto de partida" },
      { title: "Semana completa", meta: "Constancia" },
      { title: "Marca personal", meta: "Progresión" },
      { title: "Próximo objetivo", meta: "Definido por tu plan" }
    ],
    next: "Próximo objetivo",
    achievements: "Logros"
  },
  coach: {
    eyebrow: "Entrenador",
    title: "Experiencia, conectada.",
    body: "La tecnología no sustituye a un entrenador — le da contexto. Coach es una mejora premium opcional y tú decides qué puede ver un entrenador.",
    points: [
      "Cada conexión con un entrenador necesita tu aprobación.",
      "Comparte por ámbito: entreno, recuperación, rendimiento, nutrición, notas.",
      "El acceso del entrenador termina cuando termina su plan."
    ],
    badge: "Mejora premium",
    athlete: "Atleta",
    coach: "Entrenador",
    scopes: { training: "Entreno", recovery: "Recuperación", performance: "Rendimiento", nutrition: "Nutrición", notes: "Notas" },
    shared: "Compartido",
    private: "Privado"
  },
  devices: {
    eyebrow: "Donde entrenes",
    title: "Una experiencia. Todas las pantallas.",
    body: "Cambia de pantalla y mira cómo encajan las piezas.",
    tablist: "Elige una pantalla",
    tabs: { feed: "Feed", map: "Mapa", train: "Entrenar", ascend: "Ascend", nutrition: "Nutrición" },
    platforms: "Web y Android hoy · Wear OS e iOS en desarrollo"
  },
  world: {
    eyebrow: "Tu mundo del deporte",
    title: "Muchos deportes. Un solo mundo.",
    body: "Corredores y luchadores, levantadores y nadadores — un sistema que se adapta al deporte que de verdad practicas.",
    pause: "Pausar animación",
    play: "Reanudar animación"
  },
  final: {
    line1: "Tu entrenamiento,",
    line2: "por fin conectado.",
    sub: "Empieza por tu deporte. Todo lo demás se conecta desde ahí.",
    ctaPrimary: "Empieza tu camino",
    ctaSecondary: "Explorar FitConnect"
  },
  footer: {
    tagline: "Conecta. Entrena. Rinde.",
    product: "Producto", sports: "Deportes", company: "Empresa", legal: "Legal",
    links: {
      feed: "Feed", train: "Entrenar", map: "Mapa", nutrition: "Nutrición", pricing: "Precios", programs: "Programas",
      coaches: "Encontrar entrenador", methodology: "Metodología", investors: "Inversores", privacy: "Privacidad",
      terms: "Términos", signIn: "Entrar"
    },
    rights: "Todos los derechos reservados."
  }
};
