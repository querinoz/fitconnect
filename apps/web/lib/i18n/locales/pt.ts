import { ptSpot, ptSpotSport, ptSpotSurface } from "./spot";

export const pt = {
  nav: {
    findCoach: "Encontrar um coach",
    programs: "Programas",
    community: "Comunidade",
    methodology: "Metodologia",
    pricing: "Preços",
    more: "Mais",
    dashboard: "Painel do atleta",
    coachDashboard: "Painel do treinador",
    forCoaches: "Para coaches",
    signIn: "Entrar",
    openApp: "Abrir app",
    matchMe: "Encontrar em 60s",
    menu: "Menu",
    homeAria: "FitConnect — início"
  },
  demo: {
    label: "Modo demo",
    body: "Dados seeded, sem reservas reais · sign in/up são placeholders.",
    cta: "Visão geral do produto"
  },
  hero: {
    livePill: "Ao vivo · especialistas verificados em 10 desportos",
    tagline: "Sistemas · entregues · especialistas verificados",
    title1: "Os melhores",
    titleAccent: "especialistas",
    title2: "do mundo. Verificados. Avaliados. Teus.",
    subtitle:
      "Marketplace de coaches de elite com tooling de laboratório — Strava, Readiness IA e sessões ao vivo num só sítio.",
    primary: "Encontrar o meu especialista",
    secondary: "Como avaliamos coaches",
    signupCta: "Começar grátis",
    coachCta: "Tornar-me coach",
    reviewsLine: "NOT_VERIFIED avaliações verificadas",
    rejectedTitle: "NOT_VERIFIED rejeitados",
    rejectedBody: "Só os melhores especialistas entram",
    reassurance:
      "Intro · NOT_VERIFIED · €12/mês quando estiveres pronto",
    demoCta: "Ver demo ao vivo",
    fullScreenDemo: "Demo em ecrã inteiro",
    avatarAthleteAlt: "Atleta verificada",
    avatarCoachAlt: "Coach verificado",
    deviceMock: {
      readinessLabel: "Prontidão",
      metricsLine: "AMOSTRA · HRV NOT_CONNECTED · sono NOT_CONNECTED · não é uma medição ao vivo",
      athleteName: "Inês Silva",
      activityName: "Corrida matinal",
      coachName: "Tomás Reyes"
    },
    immersive: {
      statusLabel: "SYS.STATUS:",
      statusValue: "ONLINE",
      headlineLine1: "O SISTEMA",
      headlineAccent: "ELITE OS",
      headlineLine2: "PARA PERFORMANCE",
      headlineLine3: "HUMANA.",
      subtitle:
        "Liberta o teu potencial genético com telemetria avançada, IA preditiva e feedback biológico em tempo real, desenhado para atletas profissionais.",
      connect: "connect.",
      train: "train.",
      perform: "perform.",
      scrollHint: "scroll para explorar",
      tagline: "eleva cada sessão",
      badge: "feito para atletas no mundo inteiro",
      headline: "ciência da recuperação encontra",
      immersiveAccent: "performance humana",
      exploreMenu: "explorar fitconnect",
      menuLabel: "menu",
      menuAthletes: "athlete os",
      menuCoaches: "coach os",
      menuCommunity: "mapa community",
      menuPricing: "preços",
      menuMethodology: "metodologia",
      statAthletes: "NOT_VERIFIED atletas",
      statCoaches: "NOT_VERIFIED coaches",
      statActivities: "NOT_VERIFIED atividades",
      ctaPrimary: "INICIAR SESSÃO",
      ctaSecondary: "EXPLORAR TELEMETRIA"
    }
  },
  heroExtras: {
    metricsReadiness: "Prontidão",
    metricsReadinessDelta: "não é uma medição ao vivo",
    metricsCoachFit: "Encaixe coach",
    metricsCoachFitDelta: "verificado",
    metricsLoad: "Carga",
    metricsLoadDelta: "não é uma medição ao vivo",
    cardTitle: "A FitConnect torna-se o teu sistema operativo de treino.",
    cardBody: "Marketplace de coaches, inteligência wearable e feedback ao vivo num só fluxo.",
    liveDemo: "Demo ao vivo",
    sportStrength: "Força",
    sportYoga: "Yoga",
    sportRunning: "Corrida"
  },
  landingV2: {
    scrollStory: {
      eyebrow: "como funciona",
      title: "uma plataforma.",
      titleAccent: "três histórias.",
      subtitle: "scroll por fluxos de atleta, coach e sessão ao vivo — cinematográfico.",
      chapter: "capítulo",
      athletesTitle: "para atletas.",
      athletesBody: "cada movimento. entende o teu corpo. ultrapassa limites.",
      athletesCta: "abrir athlete os",
      coachesTitle: "para coaches.",
      coachesBody: "rosters. programas. evolução dos atletas.",
      coachesCta: "abrir coach os",
      togetherTitle: "juntos.",
      togetherBody: "sessões em tempo real. feedback ao vivo. gap fechado.",
      togetherCta: "explorar community",
      footerHint: "pronto quando tu estiveres",
      footerCta: "começar grátis"
    },
    map: {
      eyebrow: "Mapa ao vivo",
      title: "O teu mundo.",
      titleAccent: "Em movimento.",
      body: "Os tiles OpenFreeMap carregam em tempo real. Rotas e o atleta em movimento são LOCAL_DEMO — não GPS de hardware até ligares o Strava.",
      locate: "A minha posição",
      you: "Tu"
    },
    sportsHub: {
      eyebrow: "Sports hub",
      title: "Cada desporto.",
      titleAccent: "Uma plataforma.",
      body: "{count}+ tipos de atividade Strava — filtra stats, coaches e rotas pelo que realmente treinas.",
      logged: "atividades",
      today: "hoje",
      demo: "LOCAL_DEMO",
      types: "tipos",
      families: "famílias",
      live: "sinal demo",
      all: "Tudo",
      cycling: "Ciclismo",
      running: "Corrida",
      swimming: "Natação",
      winter: "Inverno",
      water: "Água",
      strength: "Força",
      mind: "Mente",
      racket: "Raquete",
      other: "Outros"
    }
  },
  landingEditorial: {
    gate: {
      initializing: "A INICIALIZAR O SISTEMA DE PERFORMANCE",
      brand: "FITCONNECT",
      osLabel: "ELITE OS",
      systemReady: "SISTEMA PRONTO"
    },
    problem: {
      eyebrow: "SYS.NOISE",
      title: "Fitness fragmentado não é um sistema operativo.",
      body: "HRV numa app. Rotas noutra. Notas do coach no chat. Prontidão adivinhada. A FitConnect junta atleta, coach e telemetria num único Elite OS.",
      resolve: "Um sistema. Um sinal."
    },
    ecosystem: {
      eyebrow: "MATRIZ DE DISPOSITIVOS",
      title: "Um OS em várias superfícies.",
      subtitle: "As afirmações correspondem ao que este repositório realmente envia. Sem emparelhamento inventado.",
      android: "Android",
      androidStatus: "READY · LOCAL_DEMO",
      web: "Web app",
      webStatus: "READY",
      wear: "Wear OS",
      wearStatus: "PREVIEW · LOCAL_DEMO",
      watchos: "watchOS",
      watchosStatus: "COMING SOON",
      xiaomi: "Xiaomi HyperOS",
      xiaomiStatus: "UNSUPPORTED"
    },
    productStage: {
      titleLine1: "O mesmo OS.",
      titleLine2: "Preview real.",
      subtitle:
        "Os tabs do atleta espelham o Android: Home, Discover, Activity, Community, Profile. A telemetria é LOCAL_DEMO, não GPS ao vivo.",
      athlete: "Athlete OS",
      coach: "Coach OS",
      roster: "Prontidão do plantel · LOCAL_DEMO"
    },
    hero: {
      badge: "INTRO GRÁTIS 15 MIN · €12/MÊS",
      scroll: "↓ SCROLL",
      statAthletes: "NOT_VERIFIED",
      statAthletesLabel: "ATLETAS",
      statCoaches: "NOT_VERIFIED",
      statCoachesLabel: "COACHES",
      statRating: "NOT_VERIFIED",
      statRatingLabel: "AVALIAÇÃO"
    },
    heroElite: {
      navOverview: "VISÃO DO OS",
      navTelemetry: "TELEMETRIA",
      navManifesto: "MANIFESTO",
      navInitialize: "ENTRAR NO ELITE OS",
      navEcosystem: "ECOSSISTEMA",
      navMenu: "Menu",
      navClose: "Fechar",
      osLabel: "ELITE OS",
      demoBadge: "LOCAL DEMO",
      headlineLine1: "OS de",
      headlineLine2: "performance elite.",
      subtitle:
        "A FitConnect é o sistema operativo para atletas e coaches: prontidão, carga, booking e inteligência de sessão numa Elite Surface.",
      ctaPrimary: "Entrar no Elite OS",
      ctaSecondary: "Explorar sistema",
      statCoaches: "NOT_VERIFIED",
      statCoachesLabel: "coaches verificados · LOCAL DEMO",
      statRating: "NOT_VERIFIED",
      statRatingLabel: "avaliação de atletas",
      statRejected: "NOT_VERIFIED",
      statRejectedLabel: "candidatos rejeitados",
      liveSession: "Pré-visualização de sessão",
      liveSessionTitle: "Recalibração de limiar",
      liveBadge: "LOCAL DEMO",
      telemetryHrv: "HRV",
      telemetryLoad: "Carga",
      telemetrySleep: "Sono",
      coachAction: "Ação do coach",
      coachActionBody: "O Diego cortou o intervalo final quando o drift de FC ultrapassou a linha base.",
      readinessIndex: "ÍNDICE_PRONTIDÃO",
      coachSignal: "SINAL_COACH",
      coachSignalBadge: "AJUSTADO",
      coachSignalValue: "4,2",
      coachSignalUnit: "% queda de carga"
    },
    sectionBreak: {
      connect: "CONECTA",
      perform: "PERFORMA",
      train: "TREINA",
      smarter: "MAIS INTELIGENTE",
      track: "REGISTA",
      everyMove: "CADA MOVIMENTO",
      book: "RESERVA",
      yourCoach: "O TEU COACH"
    },
    quotes: {
      athlete: {
        text: "Tinha acesso a dados que antes eram reservados a atletas olímpicos. O meu coach via o meu HRV em tempo real e ajustava a sessão ao minuto.",
        attribution: "Inês C. · Atleta FitConnect"
      },
      coach: {
        text: "Crescimento de receita · NOT_VERIFIED. A plataforma trata dos pagamentos, eu trato dos atletas.",
        attribution: "Tomás M. · Coach Verificado"
      }
    },
    manifesto: {
      block1: {
        label: "BIOMETRIA PREDITIVA",
        title: "O teu corpo fala. Nós traduzimos.",
        body: "Análise de HRV, sono, stress e carga de treino para calcular o teu Score de Prontidão diário. A IA recomenda intensidade, timing e tipo de treino ideal.",
        metric: "NOT_VERIFIED",
        metricLabel: "Score médio dos nossos atletas top"
      },
      block2: {
        label: "CURADORIA CIENTÍFICA",
        title: "NOT_VERIFIED dos candidatos são rejeitados.",
        body: "Cada coach passa por verificação de credenciais, avaliação técnica e período de prova. Só os melhores chegam à plataforma.",
        metric: "NOT_VERIFIED",
        metricLabel: "Coaches activos verificados"
      },
      block3: {
        label: "INTEGRAÇÃO COMPLETA",
        title: "O teu histórico já está aqui.",
        body: "O connect Strava está implementado. Garmin, Apple Health e Whoop ficam PREVIEW até esses providers estarem configurados — não são afirmados como live aqui."
      }
    },
    trust: {
      rating: "NOT_VERIFIED",
      ratingLabel: "AVALIAÇÃO",
      reviews: "NOT_VERIFIED",
      reviewsLabel: "AVALIAÇÕES",
      rejected: "NOT_VERIFIED",
      rejectedLabel: "REJEITADOS",
      retention: "18 meses",
      retentionLabel: "RETORNO MÉDIO",
      verified: "FitConnect Verified"
    },
    coachReel: {
      verified: "VERIFICADO",
      sessions: "sessões",
      dragHint: "Arrasta para explorar coaches"
    },
    finalCta: {
      eyebrow: "ELITE OS",
      headline: "Arranca o teu sistema de performance.",
      subheadline: "Atleta e coach na mesma superfície. Dados demo até configurares produção.",
      primary: "Entrar no Elite OS",
      secondary: "Abrir demo de atleta",
      footer: "Android · Web · Wear OS preview · watchOS em breve"
    },
    navPill: {
      demo: "Demo",
      start: "Começar →",
      discover: "Descobrir",
      coaches: "Coaches",
      pricing: "Preços"
    }
  },
  downloadSection: {
    eyebrow: "Mobile-first",
    title: "Treina a partir do bolso",
    subtitle:
      "Instala a FitConnect como PWA para painéis offline, alertas push e sync ao vivo com o teu coach.",
    installApp: "Instalar app",
    openLiveDemo: "Abrir demo ao vivo",
    tryMobileDemo: "Experimentar demo móvel"
  },
  commandPalette: {
    placeholder: "Pesquisar comandos…",
    noResults: "Sem resultados",
    navigation: "Navegação",
    actions: "Ações",
    openDemo: "Abrir painel demo",
    goDashboard: "Ir para o dashboard",
    goSessions: "Ir para sessões",
    goDiscover: "Descobrir coaches",
    goSettings: "Definições de aparência",
    goRoster: "Roster de atletas",
    goInsights: "Painéis de carga",
    hint: "⌘K para abrir",
    helpTitle: "Atalhos",
    helpBody: "g depois h Início · g depois a Insights · / procurar · ? esta ajuda · Esc fechar"
  },
  mobileApp: {
    launcher: {
      badge: "Demo da app móvel",
      titleDesktop: "Pré-visualiza a app antes de entrares.",
      subtitleDesktop:
        "Alterna entre vistas de atleta e coach e abre a demo ao vivo com um toque.",
      titleMobile: "Escolhe a vista da app a abrir.",
      subtitleMobile:
        "Estes botões iniciam sessão nas contas demo e abrem as rotas reais do painel móvel com dock inferior.",
      athleteTitle: "Painel do atleta",
      athleteSubtitle: "Prontidão, plano de hoje, sessão ao vivo e updates do coach.",
      coachTitle: "Painel do coach",
      coachSubtitle: "Prontidão do plantel, alertas IA e follow-up de atletas.",
      openAthlete: "Abrir app atleta",
      openCoach: "Abrir app coach",
      useAnotherAccount: "Usar outra conta",
      backHomeAria: "Voltar à FitConnect",
      metaTitle: "Demo da app mobile — FitConnect",
      metaDescription: "Pré-visualização FitConnect no iPhone com painéis de atleta e coach."
    },
    nav: {
      today: "Hoje",
      sessions: "Sessões",
      analysis: "Análise",
      achievements: "Conquistas",
      feed: "Feed",
      ascend: "Ascend",
      dashboard: "Dashboard",
      train: "Treinar",
      map: "Mapa",
      coach: "Coach",
      roster: "Plantel",
      inbox: "Inbox",
      profile: "Perfil",
      ariaLabel: "Navegação da app de pré-visualização"
    },
    header: {
      athleteEyebrow: "Athlete OS",
      coachEyebrow: "Coach OS",
      athleteGreeting: "Bom dia, Inês",
      coachGreeting: "Boa tarde, Diego",
      syncBadge: "Whoop sincronizado",
      syncAgo: "há 12 s"
    },
    today: {
      readiness: "Readiness IA",
      rosterGreen: "Plantel verde",
      trainHard: "Puxa forte",
      startSession: "Começar sessão",
      returnToLive: "Voltar ao live",
      hrv: "HRV",
      amberAlerts: "alertas âmbar",
      msDelta: "+4 ms",
      streak: "Série",
      personalBest: "melhor pessoal",
      sleep: "Sono",
      sleepQuality: "89% qualidade",
      load: "Carga",
      sevenDay: "7 dias",
      weeklyLoad: "Carga semanal",
      onTarget: "No alvo",
      coachAiFlag: "IA sinalizou 3 atletas para quinta mais leve.",
      athleteAiSuggest: "IA sugere mover o threshold para quinta.",
      planApproved: "Atualização do plano aprovada",
      basedOnSignals: "Com base em HRV, sono e carga da última sessão.",
      approveUpdate: "Aprovar atualização"
    },
    sessions: {
      title: "Sessões",
      liveNow: "Ao vivo",
      nextUp: "A seguir",
      workoutTitle: "Força de membros inferiores",
      workoutMeta: "45 min · coach Diego · RPE alvo 7",
      hr: "FC",
      pace: "Ritmo",
      load: "Carga",
      chartTitle: "Curva de strain ao vivo",
      chartSubtitle: "FC, ritmo e carga",
      endSession: "Terminar sessão",
      startLive: "Iniciar sessão ao vivo",
      emptyTitle: "Nenhum treino na fila",
      emptyBody:
        "Nenhuma sessão de coach na fila. Abre TRAIN para treino guiado, liga um dispositivo ou reserva um coach — a frequência cardíaca nunca é inventada.",
      startTrain: "Abrir TRAIN",
      connectDevice: "Ligar um dispositivo",
      findCoach: "Encontrar um coach",
      waitingTelemetry: "À espera do dispositivo"
    },
    coach: {
      rosterTitle: "Plantel",
      coachTitle: "Coach Diego",
      activeAthletes: "41 atletas ativos",
      onlineNow: "Online agora",
      greenReadiness: "Prontidão verde",
      amberReadiness: "Prontidão âmbar",
      sendCheckIn: "Enviar check-in",
      messageSent: "Mensagem enviada",
      emptyRoster: "Ainda não tens atletas no roster.",
      emptyCoach: "Nenhum coach está ligado a esta conta.",
      findCoach: "Encontrar um coach",
      unavailableHrv: "HRV indisponível"
    },
    inbox: {
      title: "Inbox",
      kicker: "Atualizações em tempo real",
      planApprovedTitle: "Atualização do plano aprovada",
      planApprovedBody: "Threshold de quinta movido. O coach tem a atualização.",
      planPendingBody: "IA recomenda quinta mais leve com base na recuperação.",
      approve: "Aprovar",
      checkInTitle: "Check-in do coach",
      checkInSentBody: "A tua nota está visível na pré-visualização da app.",
      checkInPrompt: "Como sentiste a última série?",
      emptyTitle: "Inbox em silêncio",
      emptyBody: "Planos e check-ins do teu coach aparecem aqui."
    },
    profile: {
      title: "Perfil",
      athleteKicker: "Perfil de atleta",
      coachKicker: "Perfil de coach",
      athleteName: "Inês Martins",
      coachName: "Diego Alvarez",
      identityEmpty: "Desporto e cidade por definir",
      fallbackName: "Tu",
      athleteRole: "Atleta híbrido · Lisboa",
      coachRole: "Coach de força · Madrid",
      streak: "Série",
      score: "Score",
      scoreUnavailable: "—"
    },
    appearance: {
      title: "Aparência",
      dark: "Escuro",
      light: "Claro"
    },
    accessibility: {
      title: "Acessibilidade",
      reduceMotion: "Reduzir movimento",
      reduceMotionDesc: "Transições mais calmas na app",
      highContrast: "Alto contraste",
      highContrastDesc: "Texto e bordas de cartões mais fortes"
    },
    security: {
      title: "Segurança e privacidade",
      wearables: "Gerir wearables ligados",
      dataExport: "Exportação de dados e controlos de privacidade",
      demoNote:
        "Controlos só de demo — ligar às definições reais de conta em produção."
    },
    cockpit: {
      demo: "LOCAL_DEMO",
      home: "Início",
      discover: "Descobrir",
      activity: "Atividade",
      community: "Comunidade",
      profile: "Perfil",
      prime: "Prime Recovery",
      means: "O que significa",
      meansBody: "Sistema nervoso preparado. Mantém intensidade, protege o sono.",
      todo: "O que fazer",
      todoBody: "Executa o bloco de limiar de hoje. Inicia o monitor quando saíres.",
      start: "Iniciar monitorização",
      pause: "Pausa",
      resume: "Retomar",
      end: "Terminar",
      gps: "GPS: percurso simulado (não é hardware)",
      frameAria: "Pré-visualização do cockpit móvel FitConnect",
      androidFrame: "Android 412",
      iphoneFrame: "iPhone 390",
      coachName: "Coach Ana · Lisboa",
      book: "Marcar intro",
      emptyFeed: "Sem posts em cache. Atualiza quando estiveres online.",
      role: "Atleta",
      sport: "Corrida · Trail"
    },
    voltline: "Voltline"
  },
  trustStrip: {
    reviews: "NOT_VERIFIED · NOT_VERIFIED avaliações verificadas",
    rejected: "NOT_VERIFIED de candidatos rejeitados",
    coaches: "Coaches verificados no marketplace"
  },
  featuredCoaches: {
    eyebrow: "Coaches em destaque",
    title: "Treina com",
    titleAccent: "especialistas de elite",
    subtitle: "Credenciais verificadas, avaliações reais, intro · NOT_VERIFIED.",
    bookIntro: "Marcar intro grátis",
    perHour: "/hora",
    sessions: "sessões",
    verified: "Verificado",
    seeAll: "Ver todos os coaches"
  },
  scienceAndTech: {
    eyebrow: "Ciência e tecnologia",
    title: "Ferramentas de laboratório para",
    titleAccent: "cada atleta",
    subtitle:
      "Readiness IA, HRV, webhooks Strava e sessões ao vivo — não é um diretório com chat.",
    cta: "Ler a metodologia",
    tiles: [
      {
        title: "Readiness Score IA",
        body: "HRV, sono, strain e carga num único dial em que o teu coach confia."
      },
      {
        title: "Webhooks Strava",
        body: "Atividades sincronizadas em segundos — sem polling, sem dashboards obsoletos."
      },
      {
        title: "Sessões ao vivo",
        body: "Sala de vídeo HD com overlay de FC e nudges do coach em tempo real."
      },
      {
        title: "Gestão de carga",
        body: "Ajustes automáticos quando a recuperação desce — o coach aprova num toque."
      }
    ]
  },
  integrationsStrip: {
    eyebrow: "Dados conectados",
    title: "Conectar · Treinar · Evoluir",
    subtitle: "Strava, Garmin, Apple Health, Whoop e Oura alimentam o teu Readiness Score.",
    step1: "Ligar wearables",
    step2: "Sync automático de atividades",
    step3: "Coach vê o quadro completo",
    syncLabel: "Sincronizado com Strava",
    syncDemo: "há 2 min"
  },
  methodologyPreview: {
    eyebrow: "The Specialist Standard™",
    title1: "Não construímos um marketplace. Construímos um",
    titleAccent: "sistema de verificação",
    title2: "que por acaso é um.",
    body: "Seis princípios separam um especialista real de alguém com uma homepage. Exigimos todos aos nossos coaches.",
    cta: "Ler a metodologia completa"
  },
  pressStrip: {
    label: "Coaches e atletas referenciados em"
  },
  emailCapture: {
    placeholder: "o.teu@email.com",
    button: "Acesso antecipado",
    success: "Estás na lista — verifica o email."
  },
  sports: {
    eyebrow: "10 desportos. 0 generalistas.",
    title: "Um especialista para cada disciplina",
    note: "Passa o rato · contagens ao vivo, atualizadas há 5 minutos"
  },
  features: {
    eyebrow: "A pilha completa",
    title1: "Não é um diretório.",
    titleAccent: "É uma pilha de treino completa",
    titleAfter: ".",
    subtitle:
      "Reconstruímos a experiência de personal training à volta do que atletas e coaches realmente precisam para obter resultados. Doze módulos — e continuamos a lançar.",
    items: [
      {
        title: "Especialistas verificados",
        body: "Cada coach é entrevistado e as certificações são validadas junto da entidade emissora. Taxa de aceitação · NOT_VERIFIED."
      },
      {
        title: "Sala de vídeo HD integrada",
        body: "Sessões remotas dentro da app, com partilha de ecrã, ferramentas de desenho e gravações automáticas para rever."
      },
      {
        title: "Agenda inteligente",
        body: "Sincronização de calendário em duas vias. Remarcação automática. Consciente de fusos. Coaches veem disponibilidade num toque."
      },
      {
        title: "Pagamentos via Stripe Connect",
        body: "Os coaches ficam com 85%. Packs, subscrições e reembolsos tratados por nós."
      },
      {
        title: "Coaching consciente da recuperação",
        body: "HRV e sono do Apple Watch / Garmin / Whoop fluem direto para o plano do teu coach."
      },
      {
        title: "Ajustes de plano por IA",
        body: "Má noite? A tua sessão de intervalos passa silenciosamente a um spin Z2. O teu coach aprova."
      },
      {
        title: "Chat em tempo real",
        body: "Notas de voz, anexos, vídeos de técnica — privados entre ti e o teu coach."
      },
      {
        title: "Atleta multi-desporto",
        body: "Yoga à segunda, BJJ à quarta, corrida ao sábado — uma identidade, uma pontuação de recuperação unificada."
      },
      {
        title: "Biblioteca de programas",
        body: "Programas assinados por coaches de referência. Contagens de conclusão ficam por publicar até haver dados de produção."
      },
      {
        title: "Intro · NOT_VERIFIED",
        body: "Experimenta cada coach sem risco. Troca quando quiseres. O teu perfil de atleta viaja contigo."
      },
      {
        title: "Comunidade de atletas",
        body: "Check-ins, PRs, antes/depois. Treina sozinho com a energia de um clube."
      },
      {
        title: "Evolução contínua",
        body: "Lançamentos a cada duas semanas. O produto em que entras em março fica melhor em maio."
      }
    ]
  },
  pricing: {
    eyebrow: "Preços",
    title1: "Preços honestos, à entrada.",
    titleAccent: "Sem surpresas",
    subtitle:
      "12 €/mês é um dezasseis-avos do que Future ou Caliber cobram — porque só pagas o teu coach quando marcas uma sessão.",
    perMonth: "/mês",
    mostPopular: "O mais escolhido",
    start: "Começar",
    compareAll: "Comparar todas as features, taxas e FAQs →",
    freeName: "Grátis",
    freeDesc: "Descobre coaches, lê avaliações, guarda favoritos — para sempre, grátis.",
    athleteName: "Atleta",
    athleteDesc: "Tudo o que precisas para um progresso sério e medível.",
    coachName: "Coach",
    coachDesc:
      "Gere o teu negócio de coaching numa só app — fica com 85% de cada reserva.",
    compareNote:
      "vs Trainerize (~€50/mês) e TrueCoach (~€35/mês) — só pagas o coach quando marcas.",
    features: {
      free: [
        "Navegação ilimitada",
        "Guarda favoritos",
        "Lê mais de NOT_VERIFIED avaliações",
        "Quiz de coach finder"
      ],
      athlete: [
        "Reservas ilimitadas",
        "Intro · NOT_VERIFIED",
        "Sync Strava automático + Readiness IA",
        "Painel completo (HRV, sono, carga)",
        "Chat com coach + biblioteca de programas",
        "Suporte prioritário · resposta NOT_VERIFIED"
      ],
      coach: [
        "Clientes ativos · limite NOT_VERIFIED",
        "Construtor de planos + biblioteca de exercícios",
        "Pagamentos via Stripe Connect",
        "Ferramentas de marketing + destaques",
        "Painel de coach + analytics"
      ]
    }
  },
  faqs: {
    eyebrow: "Perguntas, respondidas",
    title1: "Gostamos de ser",
    titleAccent: "específicos",
    subtitle: "Tudo o que gostaríamos de saber se nos inscrevêssemos esta noite.",
    items: [
      {
        q: "Como são verificados os coaches?",
        a: "Cada coach carrega as suas certificações, que validamos junto da entidade emissora. Pedimos também documento de identidade, uma entrevista de 30 minutos com um coach sénior da equipa FitConnect e uma verificação de antecedentes antes da ativação. Taxa de aprovação · NOT_VERIFIED."
      },
      {
        q: "Posso ter sessões à distância?",
        a: "Sim — a nossa sala de vídeo HD integrada está incluída, sem custo, em cada reserva. Os coaches podem marcar-se como online, presenciais ou híbridos. A sala grava por defeito para poderes rever a tua técnica mais tarde."
      },
      {
        q: "Como funcionam os pagamentos?",
        a: "Todas as reservas são processadas via Stripe Connect. O prazo de pagamento é NOT_VERIFIED, com regras de reembolso completas se cancelares dentro da política. Os coaches ficam com 85% de cada reserva."
      },
      {
        q: "E se não estiver satisfeito com o meu coach?",
        a: "Cada coach oferece uma intro · NOT_VERIFIED e podes trocar de coach a qualquer momento. As subscrições podem ser pausadas — sem perguntas — O tempo de re-pareamento é NOT_VERIFIED."
      },
      {
        q: "Suportam atletas multi-desporto?",
        a: "Sim — o teu painel trata-te como um único atleta em várias disciplinas. Treina Vinyasa à segunda, BJJ à quarta, intervalos ao sábado e vê uma única pontuação de recuperação a guiar a tua semana."
      },
      {
        q: "Em que é que a FitConnect é diferente da Future ou Caliber?",
        a: "A Future e a Caliber emparelham-te com um coach generalista da casa. A FitConnect é um marketplace de especialistas verificados em 10 desportos — yoga, surf, BJJ, escalada — que plataformas como a Future simplesmente não treinam. Ganhas a responsabilização humana, mais a verdadeira especialização."
      },
      {
        q: "O meu coach pode ver os meus dados de Apple Watch / Garmin / Whoop?",
        a: "Sim, com a tua permissão explícita. Puxamos HRV, sono, carga de treino e uma pontuação de recuperação verde / amarela / vermelha, e o teu coach pode usá-la para sugerir intensidade — ou recomendar um dia de descanso."
      },
      {
        q: "Há uma opção gratuita?",
        a: "Sim — o plano gratuito permite navegar, guardar favoritos e ler avaliações. Totais de avaliações são NOT_VERIFIED. Só pagas quando reservas uma sessão ou entras num programa."
      }
    ]
  },
  cta: {
    pill: "Tamanho da cohort · NOT_VERIFIED",
    title1: "O teu",
    titleAccent: "ano mais forte",
    title2: "começa amanhã às 8h.",
    subtitle:
      "Começar é grátis. Experimentar cada coach é grátis. 12 €/mês quando estiveres pronto.",
    primary: "Encontrar em 60 segundos",
    secondary: "Listar os teus serviços de coaching",
    reassurance:
      "Sem cartão de crédito · Intro · NOT_VERIFIED · Cancela quando quiseres"
  },
  footer: {
    tagline:
      "O marketplace de especialistas desportivos verificados, com as ferramentas de nível científico habitualmente reservadas a atletas universitários americanos.",
    productHeading: "Produto",
    companyHeading: "Empresa",
    legalHeading: "Legal",
    buildHeading: "Constrói connosco",
    buildBody:
      "O FitConnect faz parte da suite Querinoz. Consulte o nosso roadmap público e a visão geral do produto.",
    seeRoadmap: "Roadmap público",
    copyright: "Construído em Lisboa com disciplina, sem hype",
    statusOk: "Tudo a funcionar",
    about: "Sobre",
    careers: "Carreiras",
    press: "Imprensa",
    partnerships: "Parcerias",
    privacy: "Privacidade",
    terms: "Termos",
    trustSafety: "Confiança e segurança",
    contact: "Contacto",
    stravaAttribution:
      "Dados de atividade Strava mostrados com permissão. Powered by Strava."
  },
  dashboard: {
    eyebrow: "O teu sistema de atleta",
    welcome: "Bem-vinda de volta, Inês.",
    streak: "Estás numa série de 5 semanas com PRs — luz verde para puxar hoje.",
    schedule: "Agenda",
    startSession: "Começar o treino de hoje",
    aiSuggestion: "Sugestão de treino por IA",
    approvedBy: "Aprovado por Tomás",
    applyPlan: "Aplicar ao plano",
    hrvLabel: "HRV (média 7 dias)",
    readinessTitle: "Prontidão",
    readinessGreen: "Verde · puxa forte",
    upcoming: "Próximas sessões",
    habits: "Hábitos diários",
    messages: "Mensagens dos coaches",
    weeklyVolume: "Carga semanal",
    monthlyTrend: "Tendência mensal",
    sleepRecovery: "Sono e recuperação",
    viewAll: "Ver tudo",
    online: "Online",
    inPerson: "Presencial",
    tomorrow: "Amanhã",
    coachPlanTitle: "Plano do teu coach",
    coachPlanSubtitle:
      "Prescrito pelo teu especialista — as atualizações sincronizam com o coach em tempo real.",
    wearableSyncHint:
      "Sincroniza o wearable para desbloquear ajustes IA do teu coach.",
    noAthleteProfile:
      "Ainda não há perfil de atleta nesta conta. Conclui o onboarding ou liga um wearable para carregar o teu OS.",
    os: {
      greetingMorning: "Bom dia 👋",
      greetingAfternoon: "Boa tarde 👋",
      greetingEvening: "Boa noite 👋",
      greetingLateNight: "Madrugada 👋",
      titleSuffix: "Athlete OS de {name}",
      hrvTrendUp: "HRV +{delta} ms vs linha de base.",
      hrvTrendDown: "HRV −{delta} ms vs linha de base.",
      trainHard: "Treina forte hoje.",
      trainSmart: "Treina com inteligência hoje.",
      wearables: "Wearables",
      findCoach: "Encontrar coach",
      athleteRole: "Atleta · {tier}",
      upgradeTitle: "Upgrade para Athlete",
      upgradeBody: "HRV, insights IA e painel completo.",
      upgradeCta: "Começar — €12/mês",
      quickActions: "Ações rápidas",
      findSpecialist: "Encontrar especialista",
      browsePrograms: "Explorar programas",
      profile: "Perfil",
      edit: "Editar",
      sports: "Desportos",
      goal90: "Objetivo 90 dias",
      wearable: "Wearable",
      plan: "Plano",
      navOverview: "Visão geral",
      navMyCoach: "O meu coach",
      navPrograms: "Programas",
      navCommunity: "Comunidade",
      navSettings: "Definições"
    },
    todayPlan: {
      title: "Plano de hoje",
      startSession: "Iniciar sessão de hoje",
      noPlan: "Ainda sem plano atribuído.",
      approvedBy: "Aprovado por {coach}"
    },
    readiness_ring: {
      title: "Prontidão",
      subtitle: "HRV · sono · carga",
      viewDetails: "Ver detalhes",
      howItWorks: "Como funciona"
    },
    map: {
      title: "Mapa de atividade",
      subtitle: "Rotas, coaches e locais de treino perto de ti",
      viewFull: "Abrir mapa completo",
      noToken: "OpenFreeMap · OpenStreetMap"
    },
    activity_feed: {
      title: "Feed de atividade",
      live: "Ao vivo",
      empty: "Sem atividades recentes.",
      justNow: "Agora",
      hoursAgo: "há {hours}h",
      daysAgo: "há {days}d"
    },
    strava_sync: {
      title: "Sync Strava",
      synced: "Sincronizado",
      lastSync: "Última sync {time}",
      connect: "Ligar Strava"
    },
    pr_tracker: {
      title: "Tracker de PRs",
      streak: "Sequência de PRs de {weeks} semanas",
      recent: "PR recente",
      weeks: "semanas"
    }
  },
  hub: {
    mobileNav: "Navegação do painel",
    yourCoach: "O teu coach",
    wearableSync: "Apple · Garmin · Whoop",
    sessionsMonth: "Sessões este mês",
    hoursTrained: "Horas treinadas",
    prStreak: "Sequência de PRs",
    personalBest: "Melhor pessoal",
    goalCompletion: "Progresso do objetivo",
    roster: "Plantel",
    monitor: "Monitorizar",
    backToRoster: "Voltar ao plantel",
    monitorAthlete: "Monitor do atleta",
    readiness: "Prontidão",
    recoveryNotes: "Notas de recuperação e plano",
    noPlanYet: "Ainda sem plano atribuído.",
    sendRecoveryNudge: "Enviar alerta de recuperação",
    athleteNotFound: "Atleta não encontrado no teu plantel.",
    map: {
      title: "Mapa de atividade",
      nearby: "Treino perto"
    },
    activity_feed: {
      title: "Feed ao vivo",
      live: "Ao vivo"
    },
    strava_sync: {
      label: "Strava"
    },
    pr_tracker: {
      label: "PRs"
    },
    readiness_ring: {
      label: "Prontidão"
    }
  },
  coachDashboard: {
    eyebrow: "Coach OS",
    welcome: "Bem-vinda de volta, Marina.",
    streak: "Plantel, receita e retenção · NOT_VERIFIED.",
    schedule: "Calendário",
    viewRoster: "Ver plantel",
    aiAlert: "Alerta de prontidão do plantel",
    aiAlertBody:
      "3 atletas em âmbar no HRV. Sugerir intervalos mais leves na quinta — planos pré-redigidos para envio com um toque.",
    reviewPlans: "Rever sugestões",
    activeAthletes: "Atletas ativos",
    revenueMtd: "Receita MTD",
    sessionsWeek: "Sessões esta semana",
    retention: "Retenção 90 dias",
    rebookRate: "Taxa de rebook",
    weeklyRevenue: "Receita semanal",
    athleteRoster: "Plantel HRV",
    upcomingSessions: "Próximas sessões",
    clientMessages: "Mensagens de atletas",
    retentionInsights: "Insights de retenção",
    navOverview: "Visão geral",
    navAthletes: "Atletas",
    navSessions: "Sessões",
    navEarnings: "Receitas",
    navSettings: "Definições",
    defaultCoachTitle: "Especialista em ciclismo",
    thisMonth: "Este mês",
    takeHome: "líquido",
    welcomeBack: "Bem-vinda de volta 👋",
    commandCenterTitle: "Centro de Comando do Coach",
    attentionToday: "{count} atleta precisa da sua atenção hoje.",
    live: "Ao vivo",
    notifications: "Notificações",
    mrr: "MRR",
    sessionsThisMonth: "Sessões este mês",
    retentionRate: "Taxa de retenção",
    earningsStripeConnect: "Receitas e Stripe Connect",
    rosterMapTitle: "Mapa do plantel",
    rosterMapSubtitle: "{count} atletas nas suas zonas de coaching",
    programBuilderTitle: "Construtor de programas",
    programBuilderSubtitle: "Arraste blocos para reordenar o modelo de sessão",
    saveDraft: "Guardar rascunho",
    saved: "Guardado",
    publishProgram: "Publicar",
    addBlock: "Adicionar bloco",
    dragBlock: "Arrastar para reordenar",
    minutesShort: " min",
    athletePlanLabel: "Atleta de {name}"
  },
  dashboardPreview: {
    eyebrow: "Pré-visualização",
    title: "Uma plataforma.",
    titleAccent: "Dois painéis.",
    subtitle:
      "Atletas com prontidão de nível científico. Coaches com receita, HRV do plantel e sugestões com um toque — o mesmo design system.",
    athleteTab: "Painel do atleta",
    coachTab: "Painel do treinador",
    tabsAria: "Alternar pré-visualização do painel",
    athleteCta: "Abrir demo atleta",
    coachCta: "Abrir demo treinador",
    floatingTitle: "Mesmo ecossistema",
    floatingBody: "Dados fluem atleta → treinador em tempo real",
    features: [
      {
        title: "Prontidão diária",
        body: "HRV, sono, dor muscular, carga — um score verde/âmbar/vermelho."
      },
      {
        title: "Sugestões de treino IA",
        body: "Plano do coach ajustado automaticamente aos dados da noite."
      },
      {
        title: "Correlação sono",
        body: "Apple Watch, Garmin ou Whoop — sem registo duplicado."
      },
      {
        title: "Coach business OS",
        body: "Receita, retenção, HRV do plantel e pagamentos Stripe num só sítio."
      }
    ]
  },
  auth: {
    signInHeading: "Bem-vindo de volta, atleta.",
    fullNameLabel: "Nome completo",
    magicLinkSwitch: "Enviar link mágico",
    passwordSwitch: "Usar palavra-passe",
    magicLinkSend: "Enviar link mágico",
    magicLinkSending: "A enviar link…",
    signUpHeading: "Começa a treinar com um especialista a sério.",
    signInSubtitle:
      "Entra para retomares o teu plano, falares com o teu coach e veres a prontidão de hoje.",
    signUpSubtitle:
      "60 segundos até um coach a sério. Explorar é grátis, intro · NOT_VERIFIED.",
    continueWith: "Continuar com",
    or: "ou usa o email",
    emailLabel: "Email",
    emailPlaceholder: "tu@exemplo.com",
    passwordLabel: "Palavra-passe",
    passwordPlaceholder: "Pelo menos 8 caracteres",
    submitSignIn: "Entrar",
    submitSignUp: "Criar conta",
    noAccount: "Novo na FitConnect?",
    haveAccount: "Já tens conta?",
    createAccount: "Criar uma",
    signInLink: "Entrar",
    legalNote:
      "Ao continuar concordas com os nossos Termos e reconheces a nossa Política de Privacidade. Nunca publicamos em teu nome.",
    usernameLabel: "Utilizador ou email",
    usernamePlaceholder: "tu@exemplo.com",
    signInPasswordPlaceholder: "A tua palavra-passe",
    termsAgreement: "Aceito os Termos de Serviço e a Política de Privacidade.",
    invalidCredentials: "Email ou palavra-passe inválidos.",
    alreadySignedIn: "Já tens uma sessão ativa.",
    signedInAs: "Sessão iniciada como {name}",
    continueToDashboard: "Ir para o painel",
    signOut: "Terminar sessão",
    bullets: [
      "Uma conta: todos começam como Atleta; Coach é um upgrade opcional no Perfil",
      "Feed, Ascend, TRAIN, Dashboard, Perfil: um sistema operativo",
      "Recuperação só com os teus dados. Nunca inventamos HRV nem sono"
    ],
    demoBullets: [
      "Logins demo (LOCAL_DEMO): Athlete / Athlete · Coach / Coach (atleta com plano Coach demo) · Admin / Admin",
      "Painéis atleta e coach partilham plano e mensagens ao vivo",
      "HRV + sono — os mesmos dados dos dois lados"
    ]
  },
  fitme: {
    cta: "Fit.Me",
    modalTitle: "Enviar uma intro Fit.Me",
    modalSubtitle:
      "Um toque. Enviamos uma intro de 3 linhas com o teu desporto, nível e objetivo. Respondem, respondes, treinas.",
    previewLabel: "Pré-visualização · gerada automaticamente",
    sendingLabel: "A enviar intro…",
    sentTitle: "Intro enviada.",
    sentBody:
      "Avisamos-te no momento em que responderem. A maioria dos especialistas responde em 90 minutos.",
    sendButton: "Enviar Fit.Me",
    closeButton: "Concluir",
    poweredBy: "Fit.Me é a ação de intro de um toque da FitConnect.",
    introLines: [
      "Olá {name}, sou a Inês — atleta intermédia em {sport}, baseada em Lisboa.",
      "Procuro um plano sustentável de 8–12 semanas para um objetivo claro este trimestre, e a tua abordagem encaixa.",
      "Disponível para uma intro · NOT_VERIFIED esta semana — manhãs ou pós-trabalho. Avisa-me o que dá."
    ]
  },
  ai: {
    bubbleLabel: "Abrir o assistente FitConnect",
    panelTitle: "Pergunta à FitConnect",
    panelSubtitle: "O teu dia, a tua prontidão, o teu próximo treino.",
    demoTag: "Modo demo · respostas predefinidas",
    placeholder: "Pergunta o que quiseres sobre o teu treino…",
    suggestionsHeading: "Experimenta uma destas",
    sendLabel: "Enviar",
    closeLabel: "Fechar assistente",
    typingLabel: "A FitConnect está a pensar…",
    canned: [
      {
        prompt: "Sugere o treino de amanhã",
        answer:
          "A prontidão está NOT_CONNECTED. Isto é um plano de amostra, não uma medição ao vivo. Uma sessão planeada pode continuar a ser 5×5 de agachamento e depois 3 séries de RDL unilateral, 12 reps por lado. Mantém o RPE ≤ 8 e para os agachamentos se a velocidade da barra cair mais de 15%."
      },
      {
        prompt: "Explica o meu score de prontidão",
        answer:
          "Prontidão, HRV e sono estão NOT_CONNECTED até uma fonte wearable os devolver. Esta resposta é uma amostra e não é uma medição ao vivo."
      },
      {
        prompt: "Encontra-me um coach de surf na Ericeira",
        answer:
          "Os matches de coach de surf na Ericeira estão UNAVAILABLE. Um diretório de coaches ao vivo está NOT_CONNECTED, por isso esta resposta não tem nome de coach, classificação nem preço."
      },
      {
        prompt: "Porque é que quarta-feira pesou tanto?",
        answer:
          "O HRV e o sono desse dia estão NOT_CONNECTED. Este assistente não inventa uma queda nem um score. Esta resposta é uma amostra e não é uma medição ao vivo."
      }
    ]
  },
  community: {
    celebrationsHeading: "Celebrações de hoje",
    celebrationsSub:
      "PRs, primeiras sessões e séries de toda a comunidade FitConnect.",
    chip: {
      pr: "Recorde pessoal",
      hire: "Novo coach",
      streak: "Série",
      booking: "Primeira sessão"
    }
  },
  common: {
    skipToContent: "Saltar para o conteúdo principal",
    languageMenu: "Alterar idioma",
    selectLanguage: "Selecionar idioma",
    yes: "Sim",
    no: "Não",
    removeFilter: "Remover filtro"
  },
  stats: {
    athletes: "Atletas ativos",
    specialists: "Especialistas verificados",
    sessions: "Sessões concluídas",
    countries: "Países · 6 continentes",
    rating: "Classificação média dos coaches",
    rebook: "Atletas que voltam a reservar em 30 dias"
  },
  discover: {
    search: "Pesquisar",
    searchPlaceholder: "Nome, cidade, palavra-chave…",
    sport: "Desporto",
    allSports: "Todos os desportos",
    modality: "Modalidade",
    anyModality: "Qualquer",
    maxPrice: "Preço máximo",
    minExperience: "Experiência mínima",
    resetFilters: "Repor filtros",
    filtersInstant: "Os filtros aplicam-se de imediato",
    filters: "Filtros",
    titleAll: "Encontra o teu especialista",
    titleSport: "Especialistas de {sport}",
    loading: "A carregar pré-visualizações editoriais…",
    matchCount: "{count} especialistas nesta pré-visualização editorial correspondem aos teus filtros",
    sortBest: "Melhor correspondência",
    sortRating: "Melhor classificação",
    sortPriceAsc: "Preço · menor primeiro",
    sortPriceDesc: "Preço · maior primeiro",
    emptyTitle: "Nenhum especialista corresponde a esses filtros",
    emptyDesc:
      "Tenta um teto de preço mais alto, outro desporto ou remove a modalidade.",
    handPairTitle: "À procura de alguém específico?",
    handPairBody:
      "A nossa equipa Coach Match emparelha-te com até três especialistas · prazo NOT_VERIFIED. Grátis, sem compromisso.",
    handPairCta: "Pedir emparelhamento manual",
    upToPrice: "Até {price} €/h",
    yearsPlus: "{years}+ anos"
  },
  trainers: {
    eyebrow: "Especialistas em destaque",
    title: "Especialistas a sério.",
    titleAccent: "Resultados a sério.",
    subtitle:
      "Selecionados no marketplace de coaches. Experiência e retenção são publicadas por perfil — nunca como um total inventado.",
    seeAll: "Ver todos os coaches"
  },
  testimonials: {
    eyebrow: "Histórias de atletas",
    title: "Coaches reais. Progresso",
    titleAccent: "mensurável",
    subtitle:
      "As métricas destes cartões são NOT_VERIFIED."
  },
  how: {
    eyebrow: "Como funciona",
    title: "Do registo ao teu primeiro PR",
    titleAccent: "em menos de uma semana",
    subtitle:
      "Três passos. Zero fricção. Sem cartão para falar com um coach a sério.",
    steps: [
      {
        title: "Conta-nos os teus objetivos",
        body: "Perfil de 60 segundos. Desporto, nível, agenda, modalidade preferida. Mostramos os teus 3 melhores matches entre coaches realmente listados.",
        detail: "Tempo médio de match: 47 segundos"
      },
      {
        title: "Marca uma intro · NOT_VERIFIED",
        body: "Conhece o teu coach numa chamada ao vivo antes de pagar. Troca quando quiseres — o teu perfil de atleta viaja contigo. Sem re-onboarding.",
        detail: "Taxa de repetição · NOT_VERIFIED"
      },
      {
        title: "Treina, regista, evolui",
        body: "Planos semanais. Vídeo ao vivo. Registos de treino. Recuperação com HRV. Vê o painel a acender com PRs — e o teu coach a ajustar em tempo real.",
        detail: "Conclusão de objetivo · NOT_VERIFIED"
      }
    ]
  },
  why: {
    eyebrow: "Porquê FitConnect",
    title: "Seis coisas que todo o atleta pergunta",
    titleAccent: "antes da primeira sessão",
    subtitle:
      "Respondemos com números, não adjetivos. As métricas abaixo vêm do painel do marketplace, atualizado semanalmente.",
    points: [
      {
        title: "Especialistas verificados, não generalistas",
        body: "Cada coach é entrevistado; cada certificado é validado junto da entidade emissora.",
        metric: "NOT_VERIFIED",
        metricLabel: "de candidatos rejeitados"
      },
      {
        title: "Coaches respondem mais depressa que o teu chefe",
        body: "Tempo médio de primeira resposta na plataforma — medido todas as semanas.",
        metric: "NOT_VERIFIED",
        metricLabel: "tempo médio de resposta"
      },
      {
        title: "Quatro especialidades reais",
        body: "Força, mobilidade, resistência, recuperação — cada coach é avaliado em pelo menos uma.",
        metric: "4",
        metricLabel: "trilhos de especialidade"
      },
      {
        title: "Os teus dados, o teu painel",
        body: "HRV, sono, carga — são teus. Os coaches só veem o que autorizas.",
        metric: "100%",
        metricLabel: "âmbitos controlados pelo atleta"
      },
      {
        title: "Intro grátis, em todos os coaches",
        body: "Uma intro cronometrada antes do pagamento é NOT_VERIFIED.",
        metric: "NOT_VERIFIED",
        metricLabel: "voltam a reservar o mesmo coach"
      },
      {
        title: "85% para os coaches",
        body: "Take-home de marketplace comparado · NOT_VERIFIED. Depósitos diretos via Stripe Connect.",
        metric: "85%",
        metricLabel: "take-home do coach"
      }
    ]
  },
  demos: {
    eyebrow: "Vê em ação",
    title: "Três ciclos que mostram treinar com",
    titleAccent: "um especialista a sério",
    titleSuffix: "parece.",
    subtitle:
      "Sem vídeos, sem fluff — são as interações reais que terás no primeiro dia.",
    tiles: [
      {
        label: "Prontidão diária",
        body: "HRV + sono chegam ao painel antes do nascer do sol. Hoje diz: puxa forte."
      },
      {
        label: "Especialistas reais, não generalistas",
        body: "Toca num cartão de coach. Vê as certificações que validámos e o programa que assinou."
      },
      {
        label: "Match em 60 segundos",
        body: "Três perguntas. Emparelhamos-te com o especialista certo para o teu desporto."
      }
    ],
    ctaTitle: "Pronto para a coisa real?",
    ctaBody: "Especialistas verificados no marketplace. Intro · NOT_VERIFIED.",
    ctaButton: "Encontrar o meu especialista"
  },
  comparison: {
    eyebrow: "Comparar plataformas",
    title: "Porque os atletas mudam para a",
    titleAccent: "FitConnect",
    subtitle:
      "Future e Caliber são excelentes — para fitness geral. A FitConnect é para atletas com um desporto a sério.",
    feature: "Funcionalidade"
  },
  quiz: {
    eyebrow: "Coach finder",
    title: "Encontra o teu especialista em",
    titleAccent: "60 segundos",
    subtitle:
      "Responde a cinco perguntas rápidas. Mostramos os teus melhores matches de imediato.",
    back: "Voltar",
    next: "Seguinte",
    seeMatch: "Ver o meu match",
    matchTitle: "O teu melhor match",
    matchSubtitle:
      "Com base em desporto, objetivos e agenda — marca uma intro grátis para confirmar.",
    bookIntro: "Marcar intro grátis",
    browseAll: "Ver todos os coaches",
    steps: [
      "Qual é o teu desporto?",
      "Qual é o objetivo?",
      "Onde estás agora?",
      "Com que frequência podes treinar?",
      "Onde queres treinar?"
    ]
  },
  communityFeed: {
    eyebrow: "Comunidade",
    title: "O clube, online.",
    subtitle:
      "Atletas a celebrar PRs, perguntas reais, antes/depois. Coaches especialistas passam por cá. Sem economia de likes.",
    shareCta: "Partilhar check-in",
    searchPlaceholder: "Pesquisar no feed…",
    activityType: "Tipo de atividade",
    sport: "Desporto",
    allSports: "Todos os desportos",
    liveActivity: "Atividade ao vivo",
    trendingClubs: "Clubes em destaque",
    upcomingMeetups: "Encontros próximos",
    join: "Entrar",
    members: "membros",
    going: "a ir",
    emptyTitle: "Ainda não há publicações",
    emptyDesc:
      "Alarga os filtros ou sê o primeiro a publicar nesta combinação.",
    kinds: {
      all: "Todos",
      pr: "PR",
      checkin: "Check-in",
      beforeAfter: "Antes/Depois",
      race: "Prova",
      question: "Pergunta"
    },
    stats: {
      postsToday: "Publicações hoje",
      prsWeek: "PRs esta semana",
      activeClubs: "Clubes ativos"
    },
    status: {
      unavailable: "Indisponível",
      notConnected: "Sem ligação",
      clubsMissing: "Ainda não há uma fonte de clubes ligada.",
      meetupsMissing: "Ainda não há uma fonte de encontros ligada.",
      celebrationsMissing: "Ainda não há uma fonte de celebrações em direto.",
      mapLiveMissing: "OpenFreeMap · posições em direto sem ligação"
    }
  },
  programsPage: {
    eyebrow: "Biblioteca de programas",
    titleLine1: "Programas de assinatura.",
    titleAccent: "Escritos pelos coaches que os lideram.",
    subtitle:
      "Testados, baseados em evidência, com RPE. Cada programa inclui check-ins semanais e atualizações vitalícias.",
    featuredBadge: "Destaque",
    weeks: "semanas",
    athletesJoined: "atletas inscritos",
    joinProgram: "Entrar no programa",
    seeSampleWeek: "Ver semana exemplo",
    searchPlaceholder: "Pesquisar programas…",
    allSports: "Todos os desportos",
    emptyTitle: "Nenhum programa com estes filtros",
    emptyDesc: "Experimenta outro desporto ou remove o nível.",
    browseAll: "Ver todos os programas",
    levels: {
      all: "Todos",
      beginner: "Iniciante",
      intermediate: "Intermédio",
      advanced: "Avançado"
    }
  },
  pricingPage: {
    eyebrow: "Preços",
    title: "Preços honestos para",
    titleAccent: "treino honesto",
    subtitle:
      "{price} pela plataforma. A tarifa do coach é a que ele definir. Sem taxas escondidas. Sem contratos de 12 meses. Pausa quando precisares.",
    platformPriceMonthly: "€{amount}/mês",
    platformPriceAnnual: "€{equivalent}/mês, faturado anualmente (€{amount}/ano)",
    monthly: "Mensal",
    annual: "Anual",
    saveBadge: "Anual",
    perMonth: "/mês",
    billedAnnually: "faturado anualmente",
    sessionRatesTitle: "Tarifas típicas por desporto",
    sessionRatesSubtitle:
      "Os coaches definem as tarifas. Estes são medianas do marketplace.",
    sport: "Desporto",
    from: "Desde",
    typical: "Típico",
    premium: "Premium",
    faqTitle: "Perguntas sobre preços",
    faqSubtitle: "Respostas diretas. Sem scripts de vendas.",
    plans: {
      free: {
        name: "Grátis",
        desc: "Descobre coaches, lê NOT_VERIFIED avaliações, guarda favoritos.",
        cta: "Começar grátis",
        features: [
          "Navegação ilimitada",
          "favoritos",
          "Quiz de coach",
          "Todas as avaliações",
          "Suporte por email"
        ]
      },
      athlete: {
        name: "Atleta",
        desc: "Tudo para progresso a sério. Pagas sessões à parte.",
        cta: "Começar Atleta",
        features: [
          "Reservas ilimitadas",
          "Intro · NOT_VERIFIED",
          "Painel completo (HRV, sono, treino IA)",
          "Biblioteca de programas + atualizações",
          "Suporte prioritário · NOT_VERIFIED",
          "Reservas com recuperação",
          "Comunidade e clubes"
        ]
      },
      team: {
        name: "Equipa",
        desc: "Para famílias, clubes e parceiros de treino.",
        cta: "Começar Equipa",
        features: [
          "Perfis de atleta · limite NOT_VERIFIED",
          "Calendário partilhado",
          "Desconto em sessões de grupo · NOT_VERIFIED",
          "Faturação familiar",
          "Tudo do plano Atleta"
        ]
      },
      coach: {
        name: "Coach",
        desc: "Gere o teu negócio numa app. Fica com 85%.",
        cta: "Candidatar-me como coach",
        features: [
          "Clientes ativos · limite NOT_VERIFIED",
          "Construtor de planos + biblioteca de exercícios",
          "Pagamentos Stripe Connect",
          "Marketing e destaques",
          "Analytics e retenção",
          "Sessões de grupo",
          "Página de coach personalizada"
        ]
      }
    },
    reassurance: [
      {
        title: "Intro · NOT_VERIFIED",
        body: "Em todos os coaches. O teu perfil de atleta viaja contigo se mudares."
      },
      {
        title: "Sem contratos de 12 meses",
        body: "Pausa quando quiseres. Não cobramos por algo que não uses."
      },
      {
        title: "Take-home honesto",
        body: "Coaches ficam com 85%."
      }
    ],
    faqs: [
      {
        q: "Porque a taxa da plataforma é tão baixa vs Future ou Caliber?",
        a: "Future e Caliber incluem um coach no preço fixo mensal. A FitConnect cobra €12/mês e escolhes o coach à tarifa dele — Uma percentagem de poupança é NOT_VERIFIED."
      },
      {
        q: "Cobram comissão aos coaches?",
        a: "Sim — 15%. Os coaches ficam com 85%."
      },
      {
        q: "E se o meu coach cancelar?",
        a: "Crédito de cancelamento e tempo de re-pareamento · NOT_VERIFIED."
      },
      {
        q: "Posso cancelar a qualquer momento?",
        a: "Sim. A subscrição pausa de imediato; manténs acesso até ao fim do ciclo."
      }
    ]
  },
  coachLanding: {
    eyebrow: "Para coaches especialistas",
    title: "Treina o teu desporto.",
    titleAccent: "Fica com 85%.",
    subtitle:
      "Marketplace para atletas verificados e conscientes da recuperação. Mediana de NOT_VERIFIED/mês em 90 dias.",
    applyCta: "Candidatar agora",
    seeEarnings: "Ver ganhos de coaches",
    perks: [
      { title: "Fica com 85% de cada reserva", body: "Taxa da plataforma 15%. Os coaches ficam com 85% das reservas pagas. P&L publicado · NOT_VERIFIED." },
      { title: "Vídeo HD e agenda grátis", body: "Sala integrada, sem Zoom, com gravação." },
      { title: "Pagamentos Stripe Connect", body: "Fundos na conta · prazo NOT_VERIFIED." },
      { title: "Destaque · audiência NOT_VERIFIED", body: "Marketing incluído. Destaques merecidos." },
      { title: "Planos e biblioteca de exercícios", body: "exercícios, blocos personalizados." },
      { title: "Selo de coach verificado", body: "Specialist Standard™. Os atletas notam." }
    ],
    earningsTitle: "O que podes",
    earningsTitleAccent: "realmente ganhar",
    earningsSubtitle:
      "Mediana e top 10% de ganhos brutos mensais por tempo na plataforma.",
    cohortMonths: "Mês {range}",
    median: "mediana",
    top10: "top 10%",
    voicesTitle: "Histórias de coaches",
    voicesSubtitle: "Especialistas na plataforma hoje.",
    stats: {
      activeCoaches: "Coaches ativos",
      avgTakeHome: "Take-home médio",
      coachNps: "NPS coaches"
    },
    earningsBullets: [
      "Sem taxas em intros grátis",
      "Rebate de NOT_VERIFIED para ≥ 60h/mês",
      "Destaques por retenção, não pagos"
    ],
    earningsSource:
      "Fonte: coorte ativa Q1 2026, ganhos brutos (verificados no Stripe).",
    floatingMedian: "NOT_VERIFIED / mês",
    floatingMedianSub: "Mediana no mês 4",
    floatingAthletes: "NOT_VERIFIED",
    floatingAthletesSub: "Esta semana · auto-match",
    voices: [
      {
        name: "Marina Costa",
        role: "Yoga · Lisboa",
        quote:
          "Passei de 6 a 41 atletas em cinco meses. São pessoas que treinam a sério."
      },
      {
        name: "Tomás Reyes",
        role: "Powerlifting · Madrid",
        quote: "Fico com €52 de cada €60 — não €30."
      },
      {
        name: "Diego Almeida",
        role: "Maratona · Porto",
        quote: "Leio tendências de HRV em vez de perguntar como correu a semana."
      }
    ],
    onboardingEyebrow: "Onboarding",
    onboardingTitle: "Três passos. Catorze dias.",
    onboardingTitleAccent: "Ativo.",
    onboardingSteps: [
      {
        title: "Candidatura em 12 minutos",
        body: "Desporto, certificações, vídeo, agenda.",
        detail: "01"
      },
      {
        title: "Entrevista de 30 min",
        body: "Técnica, filosofia de programação e ética.",
        detail: "02"
      },
      {
        title: "Ativação do perfil",
        body: "Credenciais verificadas. Destaque nos primeiros 90 dias.",
        detail: "03"
      }
    ]
  },
  methodologyPage: {
    eyebrow: "The Specialist Standard™",
    title: "A metodologia por trás de cada",
    titleAccent: "coach FitConnect.",
    subtitle:
      "Seis princípios que cada coach tem de cumprir antes do perfil ficar visível — e a evidência por trás.",
    pillarsTitle: "Ler os seis pilares",
    pillarOf: "Pilar {n} de {total}",
    sourceLabel: "Fonte:",
    evidenceEyebrow: "A evidência",
    evidenceTitle: "A ciência em que nos apoiamos",
    evidenceSubtitle:
      "Somos marketplace, não laboratório. Estes princípios moldam entrevistas e aprovação de programas.",
    evidence: [
      {
        title: "Distribuição polarizada",
        citation: "Seiler & Tønnessen, 2009",
        body: "80% fácil / 20% intenso — padrão em endurance de elite."
      },
      {
        title: "Treino guiado por HRV",
        citation: "Vesterinen et al., 2016",
        body: "Ajustes por HRV com ganhos iguais ou superiores a planos fixos."
      },
      {
        title: "Especificidade da habilidade",
        citation: "Schmidt & Lee, 2019",
        body: "Transferência entre desportos é pequena. Generalistas não substituem especialistas."
      },
      {
        title: "Autorregulação via RPE",
        citation: "Helms et al., 2016",
        body: "RPE produz hipertrofia equivalente com melhor adesão."
      }
    ],
    quote:
      "Um coach genérico deixa-te em forma. Um especialista leva-te onde queres ir.",
    quoteAuthor: "Diego Almeida, maratonista sub-2:25 e coach FitConnect",
    stats: {
      interviewed: "Coaches entrevistados em 2026",
      accepted: "Coaches aceites",
      acceptanceRate: "Taxa de aceitação"
    },
    auditNote: "Dados auditados por equipa externa, Q1 2026"
  },
  methodologyPillars: [
    {
      title: "Especialista, não generalista",
      subtitle: "Coaches que vivem um desporto",
      body: "Planos genéricos estagnam na semana oito. Os nossos coaches comprometem-se com uma ou duas disciplinas.",
      metricLabel: "Experiência média",
      metricValue: "10,4 anos",
      citation: "Marketplace FitConnect. Totais de roster por publicar até haver dados de produção."
    },
    {
      title: "Programação consciente da recuperação",
      subtitle: "HRV + sono guiam cada sessão",
      body: "O painel lê HRV, FC de repouso e sono. O sinal de prontidão chega ao coach em tempo real.",
      metricLabel: "Lesões vs. controlo",
      metricValue: "NOT_VERIFIED",
      citation: "Estudo interno, 1 840 atletas, 2025-26"
    },
    {
      title: "Verificação real",
      subtitle: "Certificações validadas",
      body: "Cada certificado é verificado. Entrevista de 30 min. Taxa de rejeição · NOT_VERIFIED.",
      metricLabel: "Taxa de rejeição",
      metricValue: "NOT_VERIFIED",
      citation: "Onboarding 2026, Trust & Safety"
    },
    {
      title: "Progressão visível",
      subtitle: "O painel do atleta diz a verdade",
      body: "Ritmo, potência, HRV, RPE, sono — num só sítio.",
      metricLabel: "Objetivos a tempo",
      metricValue: "NOT_VERIFIED",
      citation: "Coorte 2026 H1"
    },
    {
      title: "Intro grátis, sempre",
      subtitle: "Nunca pagues antes de falar com um humano",
      body: "Intro em cada perfil · NOT_VERIFIED antes de qualquer euro.",
      metricLabel: "Mudança em 30 dias",
      metricValue: "NOT_VERIFIED",
      citation: "Análise de churn 2026"
    },
    {
      title: "Multi-desporto, uma identidade",
      subtitle: "Vinyasa segunda, BJJ quarta, intervalos sábado",
      body: "Modelamos um atleta em várias disciplinas. A recuperação conta tudo.",
      metricLabel: "Utilizadores multi-desporto",
      metricValue: "NOT_VERIFIED",
      citation: "Análise de utilizadores 2026"
    }
  ],
  meta: {
    title: "FitConnect — Elite OS",
    description:
      "Sistema operativo de performance para atletas e coaches. Prontidão, carga, booking e inteligência de sessão. Android e web. LOCAL_DEMO até haver credenciais de produção.",
    ogTitle: "FitConnect — Elite OS",
    ogDescription:
      "Um sistema operativo para atletas e coaches: prontidão, preview de telemetria e coaching na Elite Surface.",
    twitterDescription:
      "Elite OS para atletas e coaches. Prontidão, carga e coaching numa superfície. LOCAL_DEMO até a produção estar configurada."
  },
  insights: {
    kicker: "APP WEB · LOCAL_DEMO · IndexedDB ainda não existe · produção ≠ estes gráficos",
    openCta: "Painéis de carga",
    panelLoad: "Carga",
    panelProgression: "Progressão",
    panelSleep: "Sono",
    panelHistory: "Histórico",
    panelCompare: "Comparar",
    panelNotes: "Notas",
    titleLoad: "CARGA E RECUPERAÇÃO · 12 SEMANAS",
    titleProgression: "PROGRESSÃO E DISTRIBUIÇÃO",
    titleSleep: "SONO E HRV · 90 DIAS",
    titleHistory: "HISTÓRICO COMPLETO",
    titleCompare: "COMPARAÇÃO DE PERÍODOS",
    titleNotes: "DEFINIÇÕES · WEB",
    loadHeading: "Aguda vs crónica",
    loadSummary:
      "Nas 12 semanas LOCAL_DEMO, a carga crónica sobe de 42 para 56. A aguda oscila 38–61. Semana 10 é o pico agudo (61) com recuperação 54: ACWR alto, não um recorde a celebrar.",
    ctlLegend: "CTL crónica",
    atlLegend: "ATL aguda",
    recoveryHeading: "Recuperação · sono",
    recoveryScore: "64",
    recoveryHint: "SCORE · PHONE HRV NÃO LIDO",
    recoveryBody: "Sobreposição: noites < 6.2h coincidem com ATL > 55 nas semanas 4, 7 e 10.",
    progHeading: "1RM estimado · Back squat",
    exerciseLabel: "EXERCÍCIO",
    squat: "Back squat",
    bench: "Bench press",
    deadlift: "Deadlift",
    squatSummary:
      "Back squat LOCAL_DEMO: 1RM estimado 112 → 124 kg em 16 semanas. Volume semanal 8.4 t no pico. Frequência 2.1 sessões/semana.",
    benchSummary:
      "Bench press LOCAL_DEMO: 1RM estimado 78 → 86 kg em 16 semanas. Volume semanal 4.1 t no pico. Frequência 1.8 sessões/semana.",
    deadliftSummary:
      "Deadlift LOCAL_DEMO: 1RM estimado 140 → 152 kg em 16 semanas. Volume semanal 9.6 t no pico. Frequência 1.4 sessões/semana.",
    oneRmLegend: "1RM estimado",
    distHeading: "Distribuição (4 semanas)",
    distSummary: "Força 46%, cardio NOT_VERIFIED, mobilidade 16%. Empurrar vs puxar 1.4:1 (desequilíbrio marcado).",
    strength: "Força",
    cardio: "Cardio",
    mobility: "Mobilidade",
    sleepHeading: "Tendência",
    sleepSummary:
      "HRV matinal LOCAL_DEMO: mediana 48 ms. Blocos de sono < 6h nos dias 12–14 antecedem duas sessões com RPE 8. Correlação ilustrativa, não um p-value publicado.",
    hrvLegend: "HRV ms",
    historyCaption:
      "Sessões LOCAL_DEMO. Teclado: tab nas linhas. CSV gera um ficheiro real neste browser.",
    sportFilter: "DESPORTO",
    allSports: "Todos",
    sortDate: "Ordenar por data",
    exportCsv: "Exportar CSV",
    colDate: "Data",
    colSport: "Desporto",
    colDuration: "Duração",
    colOrigin: "Origem",
    colTss: "TSS",
    compareA: "A · 14 Jul – 10 Ago",
    compareB: "B · 11 Ago – 7 Set",
    sessionsLabel: "SESSÕES",
    compareABody: "Volume 4.2 h · TSS médio 61 · sono 6.8 h",
    compareBBody: "Volume 5.1 h · TSS médio 54 · sono 7.1 h (mais fácil, mais frequente)",
    compareNote: "Lado a lado para o ecrã grande. O telemóvel não tem esta vista.",
    notesBody1:
      "Aparência: dark por omissão. Respeita prefers-color-scheme e prefers-reduced-motion.",
    notesBody2: "Honeycomb: estático a 3%. Em reduced-motion, desligado.",
    notesBody3: "Fonte de verdade: IndexedDB (target ADR-002). Hoje: nenhum. Não uses localStorage como SoT.",
    notesBody4: "Logout nesta superfície não termina a sessão de treino no telemóvel.",
    bannerWatch: "Sessão a decorrer no relógio",
    bannerWeb: "És o dono desta sessão neste browser",
    bannerMeta: "Easy run · 00:18:42 · dono SM-R860",
    transfer: "Transferir para este browser",
    ownerNote: "Não inicia uma segunda sessão (ADR-002).",
    ownerNoteDone: "Relógio passa a espectador após ACK. Sem segunda sessão.",
    loading: "A carregar cache…",
    emptyLoad: "Sem histórico suficiente para CTL/ATL. Precisas de 42 dias de sessões com TSS. Nada é mostrado como zero.",
    emptyProgression: "Sem séries neste exercício. Adiciona uma sessão de força no telemóvel.",
    emptySleep: "Wearable de sono não ligado. Health Connect não lê histórico nesta build.",
    emptyHistory: "Zero sessões. O CSV exporta só o cabeçalho.",
    emptyCompare: "Escolhe dois intervalos com pelo menos uma sessão cada.",
    errorLoad: "Falha a ler a série (5xx).",
    errorProgression: "Não foi possível calcular 1RM (dados < 3 sessões válidas).",
    errorHistory: "Lista indisponível (timeout). Tenta de novo sem duplicar a sessão activa.",
    errorCompare: "Não foi possível cruzar os intervalos.",
    retry: "Tentar de novo",
    offlineLoad: "Offline. Última cache: timestamp desconhecido (sem IndexedDB). A UI não espera pela rede.",
    offlineProgression: "Offline. Progressão usa a última série em cache quando IndexedDB existir.",
    offlineSleep: "Offline. Série de 90 dias indisponível sem cache local.",
    offlineHistory: "A mostrar cache. Timestamp: desconhecido.",
    offlineCompare: "Comparação precisa de cache local (pendente).",
    qaLabel: "QA ESTADOS",
    qaDefault: "Default",
    qaLoading: "Loading",
    qaEmpty: "Vazio",
    qaError: "Erro",
    qaOffline: "Offline",
    localDemo: "LOCAL_DEMO"
  },
  zenith: {
    viewAll: "Ver tudo",
    edit: "Editar",
    manage: "Gerir",
    newBadge: "Novo",
    feedTitle: "Feed",
    stories: "Stories",
    addStory: "Adicionar story",
    you: "Tu",
    community: "Comunidade",
    notifications: "Notificações",
    composerCta: "Partilha um PR, check-in ou relato de prova…",
    nextAction: "A tua próxima ação",
    nextActionEmpty: "Sem sessão agendada — abre o TREINAR para planear hoje.",
    startWorkout: "Iniciar treino",
    openTrain: "Abrir TREINAR",
    mapSearch: "Pesquisar spots, cidades, rotas",
    filters: "Filtros",
    allSports: "Todos",
    all: "Todos",
    nearMe: "Perto de mim",
    mapView: "Mapa",
    listView: "Lista",
    spotKind: "Tipo de spot",
    skillLevel: "Nível",
    discipline: "Disciplina",
    closeFilters: "Concluído",
    trainTitle: "Treinar",
    selectedSport: "Desporto selecionado",
    changeSport: "Mudar desporto",
    todaysWorkout: "Treino de hoje",
    readiness: "Prontidão",
    recovery: "Recuperação",
    progress: "Progresso",
    thisWeek: "Esta semana",
    workouts: "treinos",
    bestSpotToday: "Melhor spot hoje",
    sessionOptions: "Opções da sessão",
    exploreMap: "Explorar o mapa",
    connectSource: "Ligar uma fonte",
    ascendTitle: "Ascend",
    ascendSubtitle: "Inteligência",
    atAGlance: "Resumo",
    sleep: "Sono",
    load: "Carga",
    aiInsight: "Insight IA",
    viewRecommendation: "Ver recomendação",
    nutrition: "Nutrição",
    viewNutrition: "Ver nutrição",
    protein: "Proteína",
    carbs: "Hidratos",
    fat: "Gordura",
    achievements: "Conquistas",
    connectedDevices: "Dispositivos ligados",
    noDevices: "Ainda sem wearable ligado.",
    hrv: "VFC",
    restingHr: "FC repouso",
    spo2: "SpO₂",
    skinTemp: "Temp. pele",
    achievementsEmpty: "Conclui uma sessão no TREINAR para ganhar o primeiro badge.",
    insightEmpty: "Ainda sem insight — aparece quando o TREINAR tiver uma sessão e uma fonte de dados.",
    logged: "registado",
    estimateTarget: "meta estimada",
    todayOverline: "Hoje",
    todayContext: "Como estás · o que fazer · o que mudou",
    discoverMenu: "Descobrir",
    openDiscovery: "Abrir menu de descoberta",
    closeDiscovery: "Fechar menu",
    profileIdentity: "Perfil / identidade",
    discoverSection: "Descobrir",
    socialSection: "Social",
    performanceSection: "Desempenho",
    otherSection: "Outros",
    profileHint: "Identidade e ligações",
    findSpecialist: "Encontrar um especialista",
    findSpecialistHint: "Fisio, nutrição, performance",
    findCoachHint: "Procurar coaches por desporto e foco",
    sportsCatalog: "Desportos",
    sportsCatalogHint: "Catálogo de desportos",
    programsHint: "Inscrição e planos",
    nearby: "Perto de ti",
    nearbyHint: "Mapa e especialistas locais",
    communityHint: "Pessoas e publicações à tua volta",
    following: "A seguir",
    followingHint: "Atletas e coaches que segues",
    saved: "Guardados",
    savedHint: "Publicações e programas guardados",
    notificationsHint: "Alertas e menções",
    trainingHistory: "Histórico de treino",
    trainingHistoryHint: "Sessões anteriores e carga",
    records: "Recordes",
    recordsHint: "Melhores marcas",
    goals: "Metas",
    goalsHint: "Objetivos ativos",
    achievementsHint: "Marcos desbloqueados",
    help: "Ajuda",
    helpHint: "Suporte e guias",
    activityCenter: "Central de atividade",
    alerts: "Alertas",
    coachMessages: "Mensagens do coach",
    noAlerts: "Nenhum alerta ainda. A entrega push precisa de credenciais de produção quando existirem.",
    noCoachMessages: "Nenhuma mensagem do coach. Elas aparecem quando o coach envia itens para a caixa.",
    notificationsSubtitle: "Push · mensagens do coach · deep links",
    nutritionSnapshotNote: "O diário fica em Nutrição, não neste painel.",
    programsAction: "Programas"
  },
  coachUpgrade: {
    becomeCoach: "Tornar-me Coach",
    coachNotActive: "Coach não ativado",
    coachPitch: "Queres treinar outras pessoas? Coach é uma capacidade premium nesta mesma conta — sem segundo login.",
    youAreAthlete: "És Atleta por defeito. A tua experiência de Atleta nunca muda.",
    whyCoachTitle: "Porquê Coach?",
    whyCoachBody: "Acompanha os atletas que te convidam, vê apenas os dados que consentem partilhar e gere sessões, programas e pagamentos num só sítio.",
    featureStudents: "Alunos e convites",
    featureMonitoring: "Monitorização com consentimento",
    featureTraining: "Gestão de treino",
    featureStats: "Estatísticas só com dados reais",
    featurePayments: "Pagamentos e recebimentos",
    planTitle: "Plano Coach",
    billingNotConfigured: "A faturação Coach não está configurada neste ambiente. Nada pode ser cobrado e o Coach não pode ser ativado aqui.",
    continueToCheckout: "Continuar para pagamento",
    checkoutPending: "Pagamento recebido — o Coach ativa assim que o fornecedor de pagamentos confirmar.",
    coachActive: "Coach ativo",
    openCoachDashboard: "Abrir painel Coach",
    coachEnded: "O teu plano Coach terminou. As funcionalidades de Atleta não são afetadas.",
    coachPaymentPending: "O pagamento Coach está pendente. Atualiza o método de pagamento para manter o Coach ativo.",
    priceAtCheckout: "Preço mostrado no pagamento",
    backToProfile: "Voltar ao perfil"
  },
  spot: ptSpot,
  spotSport: ptSpotSport,
  spotSurface: ptSpotSurface
};
