import type { LandingZenithCopy } from "./copy-types";

/** Português (PT-PT). */
export const landingZenithPt: LandingZenithCopy = {
  meta: {
    preview: "Pré-visualização do produto",
    example: "Dados de exemplo",
    concept: "Visualização conceptual",
    skipToContent: "Saltar para o conteúdo",
    languageMenu: "Alterar idioma",
    selectLanguage: "Selecionar idioma"
  },
  nav: {
    label: "Principal",
    home: "Início FitConnect",
    product: "Produto",
    sports: "Desportos",
    intelligence: "Inteligência",
    ecosystem: "Ecossistema",
    signIn: "Entrar",
    getStarted: "Começar",
    openMenu: "Abrir menu",
    closeMenu: "Fechar menu"
  },
  hero: {
    eyebrow: "FitConnect™ Zenith",
    tagline: "Uma app para o atleta inteiro",
    line1: "Cada sinal.",
    line2: "Um próximo passo.",
    sub: "Treino, recuperação, nutrição e os locais onde treinas — ligados numa app que te diz o que fazer a seguir.",
    ctaPrimary: "Começar",
    ctaSecondary: "Ver como funciona",
    chips: ["Perfil desportivo", "Sessão de hoje", "Fonte de recuperação"],
    scroll: "Deslizar"
  },
  sports: {
    eyebrow: "Uma app. Todos os desportos.",
    title: ["Uma plataforma.", "Todos os desportos.", "A tua progressão."],
    body: "Cada desporto tem os seus tipos de sessão, métricas, estratégia de progressão e perfil nutricional — um dia de força nunca é tratado como uma corrida longa.",
    registry: "{count} perfis desportivos",
    chapterLabel: "Capítulo",
    chapters: {
      run: { word: "Correr", sport: "Corrida", line: "Leve, tempo, intervalos, longos — ao ritmo do plano." },
      ride: { word: "Pedalar", sport: "Ciclismo", line: "Subidas, voltas e percursos, lidos como treino." },
      football: { word: "Rematar", sport: "Futebol", line: "Carga de jogo e treinos na mesma semana." },
      court: { word: "Subir", sport: "Basquetebol", line: "Potência, condição física e recuperação entre jogos." },
      tennis: { word: "Servir", sport: "Ténis", line: "Sessões de campo equilibradas com força." },
      swim: { word: "Nadar", sport: "Natação", line: "Séries, distância e ritmo na água." },
      row: { word: "Remar", sport: "Remo", line: "Ritmo contínuo, peças e ergómetro." },
      fight: { word: "Lutar", sport: "Boxe", line: "Rounds, técnica e fases de preparação." },
      lift: { word: "Levantar", sport: "Força", line: "Blocos, progressões e descargas." },
      mtb: { word: "Descer", sport: "BTT", line: "Trilhos, técnica e descidas, registados como treino." },
      bjj: { word: "Rolar", sport: "Jiu-jitsu brasileiro", line: "Rounds, posições e técnica, uma preparação de cada vez." }
    }
  },
  journey: {
    arc: ["Um atleta", "Vários desportos", "Uma inteligência", "Um ecossistema", "FitConnect™"],
    index: "Um atleta, capítulo a capítulo"
  },
  feed: {
    eyebrow: "Feed",
    title: "Vê o que importa a seguir.",
    body: "O teu feed abre com uma próxima ação clara do plano de hoje — depois as pessoas e sessões que segues.",
    points: [
      "A próxima ação vem diretamente do plano de hoje.",
      "Stories e publicações dos atletas que segues.",
      "Quando algo ainda não está disponível, o feed di-lo."
    ],
    screen: {
      title: "Feed",
      stories: "Stories",
      addStory: "Adicionar",
      you: "Tu",
      nextAction: "A tua próxima ação",
      workout: "Corrida tempo",
      workoutMeta: "Corrida · 42 min · Construção",
      start: "Iniciar treino",
      postTitle: "Tu",
      postMeta: "Sessão da manhã",
      postBody: "Corrida tempo feita. Último bloco mais rápido que o primeiro."
    }
  },
  recovery: {
    eyebrow: "Prontidão e recuperação",
    title: "Os teus dados tornam-se uma decisão.",
    body: "A FitConnect transforma os sinais que ligas numa leitura de prontidão — e muda o plano de hoje quando deve.",
    steps: [
      { label: "Dados", text: "Sono, frequência cardíaca e carga de treino das fontes que ligas." },
      { label: "Interpretação", text: "A prontidão só é calculada quando existe um sinal real." },
      { label: "Ação", text: "A sessão de hoje adapta-se — ou explica claramente porque não." }
    ],
    ringLabel: "Prontidão",
    connected: "Fonte ligada",
    notConnected: "Não ligado",
    notConnectedBody: "Sem fonte, sem valor. A FitConnect nunca adivinha a tua recuperação.",
    footnote: "A FitConnect apoia decisões de treino. Não é um dispositivo médico e não faz diagnósticos."
  },
  train: {
    eyebrow: "Treinar",
    title: "O teu centro de comando.",
    body: "Escolhe o desporto, abre a sessão de hoje e começa. Prontidão, recuperação e a tua semana a um olhar de distância.",
    points: [
      "Sessões guiadas com os blocos do teu desporto.",
      "Prontidão e recuperação ao lado do botão de início.",
      "A tua semana, sessão a sessão."
    ],
    blocks: [{ label: "Aquecimento", meta: "8 min" }, { label: "Principal", meta: "26 min" }, { label: "Retorno à calma", meta: "8 min" }],
    screen: {
      title: "Treinar",
      selectedSport: "Desporto selecionado",
      sport: "Corrida",
      changeSport: "Mudar",
      today: "Treino de hoje",
      workout: "Intervalos tempo",
      workoutMeta: "42 min · 3 blocos",
      block: "Principal · 26 min",
      start: "Iniciar treino",
      readiness: "Prontidão",
      recovery: "Recuperação",
      notConnected: "Não ligado",
      connectSource: "Ligar uma fonte",
      week: "Esta semana",
      weekMeta: "3 de 5 sessões"
    }
  },
  map: {
    eyebrow: "Mapa de inteligência desportiva",
    title: "Onde treinas importa.",
    body: "Encontra pistas, campos, piscinas e percursos perto de ti, filtrados por desporto e nível.",
    search: "Pesquisar locais, cidades, percursos",
    filters: ["Todos", "Master", "Secreto", "Iniciante"],
    kinds: {
      standard: { name: "Local standard", text: "Locais indicados pela comunidade, abertos a todos." },
      master: { name: "Local master", text: "Certificado por verificação — não pode ser autodeclarado." },
      secret: { name: "Local secreto", text: "Partilhado em privado. A localização exata fica protegida." }
    },
    sheet: { title: "Pista ribeirinha", meta: "Corrida · Standard · Iniciante", route: "Percurso", distance: "a 1,2 km" },
    nearMe: "Perto de mim"
  },
  nutrition: {
    eyebrow: "Nutrição",
    title: "Comer também é treinar.",
    body: "Escolhe um objetivo e a nutrição acompanha o teu desporto, o teu perfil e o teu dia — com dados alimentares reais.",
    goals: [
      { label: "Ganhar", text: "Ganhar massa com proteína e energia suficientes." },
      { label: "Perder", text: "Perder peso mantendo o rendimento." },
      { label: "Resistência", text: "Energia para sessões longas e recuperação." },
      { label: "Energia", text: "Energia estável para o treino e o dia." }
    ],
    sources: "Dados alimentares do USDA, Open Food Facts e PortFIR.",
    screen: {
      title: "Nutrição",
      goal: "Objetivo · Resistência",
      kcal: "kcal objetivo",
      protein: "Proteína",
      carbs: "Hidratos",
      fat: "Gordura",
      meals: ["Pequeno-almoço · aveia, iogurte, frutos", "Almoço · arroz, frango, legumes", "Pós-treino · batido de recuperação"],
      hydration: "Hidratação"
    }
  },
  intelligence: {
    eyebrow: "Inteligência",
    title: "Seis sinais. Uma resposta.",
    body: "A camada de inteligência lê o que ligaste, mostra o raciocínio e sugere uma ação — com um nível de confiança honesto.",
    inputs: ["Desporto", "Treino", "Recuperação", "Nutrição", "Local", "Contexto"],
    outputLabel: "O teu próximo passo",
    outputTitle: "Mantém o tempo, corta um intervalo.",
    outputBody: "A carga subiu esta semana e não há sinal de recuperação, por isso o plano reduz o volume em vez de adivinhar.",
    confidence: "Confiança · Média",
    footnote: "As recomendações só usam os dados que escolhes partilhar. Nunca fazem diagnósticos."
  },
  ecosystem: {
    eyebrow: "Ecossistema",
    title: "Liga o que já usas.",
    body: "O relógio, o telemóvel e as apps de treino alimentam uma só imagem. Cada ligação mostra exatamente em que estado está.",
    status: { live: "Disponível", android: "App Android", development: "Em desenvolvimento", planned: "Planeado" },
    coreLabel: "Inteligência FitConnect"
  },
  ascend: {
    eyebrow: "Ascend",
    title: "Progresso que se vê.",
    body: "Cada sessão concluída faz-te subir. O Ascend transforma o teu histórico em marcos e no teu próximo objetivo.",
    milestones: [
      { title: "Primeira sessão", meta: "A tua base" },
      { title: "Semana completa", meta: "Consistência" },
      { title: "Recorde pessoal", meta: "Progressão" },
      { title: "Próximo objetivo", meta: "Definido pelo plano" }
    ],
    next: "Próximo objetivo",
    achievements: "Conquistas"
  },
  coach: {
    eyebrow: "Treinador",
    title: "Experiência, ligada.",
    body: "A tecnologia não substitui um treinador — dá-lhe contexto. O modo Coach é um upgrade premium opcional e és tu quem decide o que um treinador pode ver.",
    points: [
      "Cada ligação a um treinador precisa da tua aprovação.",
      "Partilha por âmbito: treino, recuperação, rendimento, nutrição, notas.",
      "O acesso do treinador termina quando o plano dele termina."
    ],
    badge: "Upgrade premium",
    athlete: "Atleta",
    coach: "Treinador",
    scopes: { training: "Treino", recovery: "Recuperação", performance: "Rendimento", nutrition: "Nutrição", notes: "Notas" },
    shared: "Partilhado",
    private: "Privado"
  },
  devices: {
    eyebrow: "Onde quer que treines",
    title: "Uma experiência. Todos os ecrãs.",
    body: "Muda de ecrã e vê como as peças encaixam.",
    tablist: "Escolhe um ecrã",
    tabs: { feed: "Feed", map: "Mapa", train: "Treinar", ascend: "Ascend", nutrition: "Nutrição" },
    platforms: "Web e Android hoje · Wear OS e iOS em desenvolvimento"
  },
  world: {
    eyebrow: "O teu mundo do desporto",
    title: "Muitos desportos. Um só mundo.",
    body: "Corredores e lutadores, halterofilistas e nadadores — um sistema que se adapta ao desporto que realmente praticas.",
    pause: "Pausar animação",
    play: "Retomar animação"
  },
  final: {
    line1: "O teu treino,",
    line2: "finalmente ligado.",
    sub: "Começa pelo teu desporto. Tudo o resto liga-se a partir daí.",
    ctaPrimary: "Começar a jornada",
    ctaSecondary: "Explorar a FitConnect"
  },
  footer: {
    tagline: "Liga. Treina. Rende.",
    product: "Produto",
    sports: "Desportos",
    company: "Empresa",
    legal: "Legal",
    links: {
      feed: "Feed",
      train: "Treinar",
      map: "Mapa",
      nutrition: "Nutrição",
      pricing: "Preços",
      programs: "Programas",
      coaches: "Encontrar treinador",
      methodology: "Metodologia",
      investors: "Investidores",
      privacy: "Privacidade",
      terms: "Termos",
      signIn: "Entrar"
    },
    rights: "Todos os direitos reservados."
  }
};
