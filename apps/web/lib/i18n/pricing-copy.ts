import type { Lang } from "./types";

/**
 * Pricing page copy outside the shared plan dictionary (hero, badges, reassurance, rates,
 * comparison, FAQ). Honesty is kept: claims without a measured source say so in plain words.
 * `{monthlyPrice}` is replaced with the price from billing code (lib/stripe/pricing-display).
 */
export type PricingCopy = {
  eyebrow: string;
  titleLead: string;
  titleAccent: string;
  popular: string;
  forCoaches: string;
  reassurance: { title: string; body: string }[];
  ratesEyebrow: string;
  ratesTitle: string;
  ratesNote: string;
  ratesCell: string;
  ratesCellNote: string;
  sports: string[];
  ratesFooter: string;
  compareEyebrow: string;
  compareTitle: string;
  compareBody: string;
  pending: string;
  noData: string;
  blendedLabel: string;
  compareFooter: string;
  faqTitle: string;
  faqs: { q: string; a: string }[];
};

export const PRICING_COPY: Record<Lang, PricingCopy> = {
  pt: {
    eyebrow: "Preços",
    titleLead: "Um plano para",
    titleAccent: "atletas e coaches",
    popular: "Mais popular",
    forCoaches: "Para coaches",
    reassurance: [
      {
        title: "Chamada de apresentação",
        body: "A apresentação gratuita com cada coach está por confirmar. Podes mudar de coach; o teu perfil de atleta vai contigo."
      },
      {
        title: "Sem contratos de 12 meses",
        body: "Pausa quando quiseres, sem perguntas. Ninguém deve pagar por um serviço que não usa."
      },
      {
        title: "Rendimento honesto",
        body: "Os coaches ficam com 85% de cada reserva paga. É a taxa da plataforma no código de faturação (15% plataforma / 85% coach). Ranking do marketplace e P&L publicado: por confirmar."
      }
    ],
    ratesEyebrow: "Preço por sessão",
    ratesTitle: "Quanto custa mesmo o teu coach",
    ratesNote: "Cada coach define o seu preço. Medianas do marketplace: sem dados.",
    ratesCell: "Sem dados",
    ratesCellNote: "Ainda não há mediana medida do preço por sessão.",
    sports: ["Yoga", "Força", "Surf", "Escalada", "Corrida", "Ciclismo"],
    ratesFooter: "Os treinadores definem o seu preço. Descontos de apresentação: por confirmar.",
    compareEyebrow: "Comparação de preços",
    compareTitle: "Custo face a outros produtos de coaching",
    compareBody: "Os preços da concorrência e um total mensal combinado precisam de uma fonte medida.",
    pending: "Por confirmar",
    noData: "Sem dados",
    blendedLabel: "Total combinado de sessões FitConnect",
    compareFooter: "A poupança percentual face a outros produtos está por confirmar. A taxa da plataforma nesta página é o preço no código de faturação.",
    faqTitle: "Perguntas sobre preços",
    faqs: [
      {
        q: "Porque é que a taxa da plataforma é tão baixa face ao Future ou ao Caliber?",
        a: "A FitConnect cobra uma taxa de plataforma ({monthlyPrice}) e deixa-te escolher um coach ao preço por hora dele. Pagas as sessões que reservas. A poupança face ao Future ou ao Caliber está por confirmar."
      },
      {
        q: "Ficam com uma parte do que os coaches recebem?",
        a: "Sim: uma taxa de plataforma de 15% nas reservas pagas. Os coaches ficam com 85%. Essa divisão é a política de faturação no código. Ranking face a outros marketplaces e P&L publicado: por confirmar."
      },
      {
        q: "O que acontece se o meu coach cancelar?",
        a: "Crédito de cancelamento e tempo para novo emparelhamento: por confirmar. Não há bónus de reembolso medido nem SLA de resposta na política do produto."
      },
      {
        q: "Posso cancelar quando quiser?",
        a: "Sim. A subscrição pausa de imediato e manténs o acesso até ao fim do ciclo de faturação atual. Sem emails de retenção, sem atrito."
      }
    ]
  },
  en: {
    eyebrow: "Pricing",
    titleLead: "One plan for",
    titleAccent: "athletes and coaches",
    popular: "Most popular",
    forCoaches: "For coaches",
    reassurance: [
      {
        title: "Intro call",
        body: "A free intro with every coach is unverified. Switching coaches is available; your athlete profile travels with you."
      },
      {
        title: "No 12-month contracts",
        body: "Pause any time, no questions asked. We don't think anyone should pay for a service they're not using."
      },
      {
        title: "Honest take-home",
        body: "Coaches keep 85% of every paid booking. That is the platform fee in billing code (15% platform / 85% coach). A marketplace ranking and a published P&L are unverified."
      }
    ],
    ratesEyebrow: "Per-session rates",
    ratesTitle: "What your coach actually costs",
    ratesNote: "Coaches set their own rate. Marketplace medians: no data yet.",
    ratesCell: "No data",
    ratesCellNote: "No measured session-rate median.",
    sports: ["Yoga", "Strength", "Surf", "Climbing", "Running", "Cycling"],
    ratesFooter: "Trainers set their own rate. Intro discounts are unverified.",
    compareEyebrow: "Price comparison",
    compareTitle: "Cost versus other coaching products",
    compareBody: "Competitor prices and a blended monthly total need a measured source.",
    pending: "Unverified",
    noData: "No data",
    blendedLabel: "FitConnect blended session total",
    compareFooter: "A percentage saving versus other products is unverified. The platform fee on this page is the price in billing code.",
    faqTitle: "Pricing FAQs",
    faqs: [
      {
        q: "Why is the platform fee so low compared to Future or Caliber?",
        a: "FitConnect charges a platform fee ({monthlyPrice}) and lets you choose a coach at their hourly rate. You pay for the sessions you book. A saving versus Future or Caliber is unverified."
      },
      {
        q: "Do you take a cut from coaches?",
        a: "Yes: a 15% platform fee on paid bookings. Coaches keep 85%. That split is the billing policy in code. A ranking against other marketplaces, and a published P&L, are unverified."
      },
      {
        q: "What happens if my coach cancels?",
        a: "Cancellation credit and re-pair time are unverified. There is no measured refund bonus or response SLA in the product policy."
      },
      {
        q: "Can I cancel any time?",
        a: "Yes. Your subscription pauses immediately and you keep access until the end of the current billing cycle. No retention emails, no friction."
      }
    ]
  },
  es: {
    eyebrow: "Precios",
    titleLead: "Un plan para",
    titleAccent: "atletas y coaches",
    popular: "Más popular",
    forCoaches: "Para coaches",
    reassurance: [
      {
        title: "Llamada de presentación",
        body: "La presentación gratuita con cada coach está sin verificar. Puedes cambiar de coach; tu perfil de atleta va contigo."
      },
      {
        title: "Sin contratos de 12 meses",
        body: "Pausa cuando quieras, sin preguntas. Nadie debería pagar por un servicio que no usa."
      },
      {
        title: "Ingresos honestos",
        body: "Los coaches se quedan el 85% de cada reserva pagada. Es la comisión de la plataforma en el código de facturación (15% plataforma / 85% coach). Ranking del marketplace y P&L publicado: sin verificar."
      }
    ],
    ratesEyebrow: "Precio por sesión",
    ratesTitle: "Lo que cuesta de verdad tu coach",
    ratesNote: "Cada coach fija su precio. Medianas del marketplace: sin datos.",
    ratesCell: "Sin datos",
    ratesCellNote: "Aún no hay una mediana medida del precio por sesión.",
    sports: ["Yoga", "Fuerza", "Surf", "Escalada", "Running", "Ciclismo"],
    ratesFooter: "Los entrenadores fijan su precio. Descuentos de presentación: sin verificar.",
    compareEyebrow: "Comparación de precios",
    compareTitle: "Coste frente a otros productos de coaching",
    compareBody: "Los precios de la competencia y un total mensual combinado necesitan una fuente medida.",
    pending: "Sin verificar",
    noData: "Sin datos",
    blendedLabel: "Total combinado de sesiones FitConnect",
    compareFooter: "El ahorro porcentual frente a otros productos está sin verificar. La comisión de esta página es el precio del código de facturación.",
    faqTitle: "Preguntas sobre precios",
    faqs: [
      {
        q: "¿Por qué la comisión de la plataforma es tan baja frente a Future o Caliber?",
        a: "FitConnect cobra una comisión de plataforma ({monthlyPrice}) y te deja elegir un coach a su tarifa por hora. Pagas las sesiones que reservas. El ahorro frente a Future o Caliber está sin verificar."
      },
      {
        q: "¿Os quedáis una parte de lo que cobran los coaches?",
        a: "Sí: una comisión del 15% en las reservas pagadas. Los coaches se quedan el 85%. Ese reparto es la política de facturación en el código. Ranking frente a otros marketplaces y P&L publicado: sin verificar."
      },
      {
        q: "¿Qué pasa si mi coach cancela?",
        a: "Crédito por cancelación y tiempo de reasignación: sin verificar. No hay bonificación de reembolso medida ni SLA de respuesta en la política del producto."
      },
      {
        q: "¿Puedo cancelar cuando quiera?",
        a: "Sí. Tu suscripción se pausa de inmediato y mantienes el acceso hasta el final del ciclo de facturación actual. Sin emails de retención, sin fricción."
      }
    ]
  },
  fr: {
    eyebrow: "Tarifs",
    titleLead: "Une offre pour",
    titleAccent: "athlètes et coachs",
    popular: "La plus choisie",
    forCoaches: "Pour les coachs",
    reassurance: [
      {
        title: "Appel de présentation",
        body: "La présentation gratuite avec chaque coach est non vérifiée. Tu peux changer de coach ; ton profil d’athlète te suit."
      },
      {
        title: "Pas d’engagement de 12 mois",
        body: "Mets en pause quand tu veux, sans questions. Personne ne devrait payer un service inutilisé."
      },
      {
        title: "Revenu honnête",
        body: "Les coachs gardent 85 % de chaque réservation payée. C’est la commission de la plateforme dans le code de facturation (15 % plateforme / 85 % coach). Classement du marketplace et P&L publié : non vérifiés."
      }
    ],
    ratesEyebrow: "Tarif par séance",
    ratesTitle: "Ce que coûte vraiment ton coach",
    ratesNote: "Chaque coach fixe son tarif. Médianes du marketplace : pas de données.",
    ratesCell: "Pas de données",
    ratesCellNote: "Aucune médiane mesurée du tarif par séance.",
    sports: ["Yoga", "Force", "Surf", "Escalade", "Course", "Vélo"],
    ratesFooter: "Les entraîneurs fixent leur tarif. Remises de présentation : non vérifiées.",
    compareEyebrow: "Comparaison des prix",
    compareTitle: "Coût face aux autres produits de coaching",
    compareBody: "Les prix des concurrents et un total mensuel combiné nécessitent une source mesurée.",
    pending: "Non vérifié",
    noData: "Pas de données",
    blendedLabel: "Total combiné des séances FitConnect",
    compareFooter: "L’économie en pourcentage face aux autres produits est non vérifiée. La commission affichée ici est le prix du code de facturation.",
    faqTitle: "Questions sur les tarifs",
    faqs: [
      {
        q: "Pourquoi la commission est-elle si basse face à Future ou Caliber ?",
        a: "FitConnect facture une commission de plateforme ({monthlyPrice}) et te laisse choisir un coach à son tarif horaire. Tu paies les séances réservées. L’économie face à Future ou Caliber est non vérifiée."
      },
      {
        q: "Prenez-vous une part sur les coachs ?",
        a: "Oui : une commission de 15 % sur les réservations payées. Les coachs gardent 85 %. Ce partage est la règle de facturation dans le code. Classement face aux autres marketplaces et P&L publié : non vérifiés."
      },
      {
        q: "Que se passe-t-il si mon coach annule ?",
        a: "Crédit d’annulation et délai de réaffectation : non vérifiés. Aucun bonus de remboursement mesuré ni SLA de réponse dans la politique du produit."
      },
      {
        q: "Puis-je annuler à tout moment ?",
        a: "Oui. Ton abonnement est mis en pause immédiatement et tu gardes l’accès jusqu’à la fin du cycle de facturation. Pas d’emails de rétention, pas de friction."
      }
    ]
  },
  de: {
    eyebrow: "Preise",
    titleLead: "Ein Plan für",
    titleAccent: "Athleten und Coaches",
    popular: "Am beliebtesten",
    forCoaches: "Für Coaches",
    reassurance: [
      {
        title: "Kennenlerngespräch",
        body: "Ein kostenloses Kennenlernen mit jedem Coach ist nicht verifiziert. Du kannst den Coach wechseln; dein Athletenprofil kommt mit."
      },
      {
        title: "Keine 12-Monats-Verträge",
        body: "Pausiere jederzeit, ohne Rückfragen. Niemand sollte für einen Dienst zahlen, den er nicht nutzt."
      },
      {
        title: "Ehrlicher Verdienst",
        body: "Coaches behalten 85 % jeder bezahlten Buchung. Das ist die Plattformgebühr im Abrechnungscode (15 % Plattform / 85 % Coach). Marktplatz-Ranking und veröffentlichte GuV: nicht verifiziert."
      }
    ],
    ratesEyebrow: "Preis pro Einheit",
    ratesTitle: "Was dein Coach wirklich kostet",
    ratesNote: "Coaches legen ihren Preis selbst fest. Marktplatz-Mediane: keine Daten.",
    ratesCell: "Keine Daten",
    ratesCellNote: "Noch kein gemessener Median pro Einheit.",
    sports: ["Yoga", "Kraft", "Surfen", "Klettern", "Laufen", "Radfahren"],
    ratesFooter: "Trainer legen ihren Preis selbst fest. Einführungsrabatte: nicht verifiziert.",
    compareEyebrow: "Preisvergleich",
    compareTitle: "Kosten im Vergleich zu anderen Coaching-Produkten",
    compareBody: "Preise der Konkurrenz und eine kombinierte Monatssumme brauchen eine gemessene Quelle.",
    pending: "Nicht verifiziert",
    noData: "Keine Daten",
    blendedLabel: "Kombinierte FitConnect-Einheiten",
    compareFooter: "Eine prozentuale Ersparnis gegenüber anderen Produkten ist nicht verifiziert. Die Plattformgebühr auf dieser Seite ist der Preis im Abrechnungscode.",
    faqTitle: "Fragen zu Preisen",
    faqs: [
      {
        q: "Warum ist die Plattformgebühr so niedrig im Vergleich zu Future oder Caliber?",
        a: "FitConnect berechnet eine Plattformgebühr ({monthlyPrice}) und du wählst einen Coach zu seinem Stundensatz. Du zahlst die gebuchten Einheiten. Eine Ersparnis gegenüber Future oder Caliber ist nicht verifiziert."
      },
      {
        q: "Behaltet ihr einen Anteil von Coaches ein?",
        a: "Ja: 15 % Plattformgebühr auf bezahlte Buchungen. Coaches behalten 85 %. Diese Aufteilung ist die Abrechnungsregel im Code. Ranking gegenüber anderen Marktplätzen und veröffentlichte GuV: nicht verifiziert."
      },
      {
        q: "Was passiert, wenn mein Coach absagt?",
        a: "Stornogutschrift und Zeit bis zur neuen Zuordnung: nicht verifiziert. Es gibt keinen gemessenen Erstattungsbonus und keine Antwort-SLA in der Produktrichtlinie."
      },
      {
        q: "Kann ich jederzeit kündigen?",
        a: "Ja. Dein Abo pausiert sofort und du behältst den Zugang bis zum Ende des aktuellen Abrechnungszeitraums. Keine Rückhol-E-Mails, keine Hürden."
      }
    ]
  },
  it: {
    eyebrow: "Prezzi",
    titleLead: "Un piano per",
    titleAccent: "atleti e coach",
    popular: "Il più scelto",
    forCoaches: "Per i coach",
    reassurance: [
      {
        title: "Chiamata di presentazione",
        body: "La presentazione gratuita con ogni coach non è verificata. Puoi cambiare coach; il tuo profilo atleta ti segue."
      },
      {
        title: "Nessun contratto di 12 mesi",
        body: "Metti in pausa quando vuoi, senza domande. Nessuno dovrebbe pagare un servizio che non usa."
      },
      {
        title: "Guadagno onesto",
        body: "I coach tengono l’85% di ogni prenotazione pagata. È la commissione della piattaforma nel codice di fatturazione (15% piattaforma / 85% coach). Classifica del marketplace e P&L pubblicato: non verificati."
      }
    ],
    ratesEyebrow: "Prezzo per sessione",
    ratesTitle: "Quanto costa davvero il tuo coach",
    ratesNote: "Ogni coach fissa la sua tariffa. Mediane del marketplace: nessun dato.",
    ratesCell: "Nessun dato",
    ratesCellNote: "Nessuna mediana misurata del prezzo per sessione.",
    sports: ["Yoga", "Forza", "Surf", "Arrampicata", "Corsa", "Ciclismo"],
    ratesFooter: "I trainer fissano la loro tariffa. Sconti di presentazione: non verificati.",
    compareEyebrow: "Confronto prezzi",
    compareTitle: "Costo rispetto ad altri prodotti di coaching",
    compareBody: "I prezzi dei concorrenti e un totale mensile combinato richiedono una fonte misurata.",
    pending: "Non verificato",
    noData: "Nessun dato",
    blendedLabel: "Totale combinato sessioni FitConnect",
    compareFooter: "Il risparmio percentuale rispetto ad altri prodotti non è verificato. La commissione in questa pagina è il prezzo nel codice di fatturazione.",
    faqTitle: "Domande sui prezzi",
    faqs: [
      {
        q: "Perché la commissione è così bassa rispetto a Future o Caliber?",
        a: "FitConnect applica una commissione di piattaforma ({monthlyPrice}) e ti lascia scegliere un coach alla sua tariffa oraria. Paghi le sessioni che prenoti. Il risparmio rispetto a Future o Caliber non è verificato."
      },
      {
        q: "Trattenete una parte ai coach?",
        a: "Sì: una commissione del 15% sulle prenotazioni pagate. I coach tengono l’85%. Questa divisione è la regola di fatturazione nel codice. Classifica rispetto ad altri marketplace e P&L pubblicato: non verificati."
      },
      {
        q: "Cosa succede se il mio coach annulla?",
        a: "Credito di cancellazione e tempo di riassegnazione: non verificati. Non c’è un bonus di rimborso misurato né uno SLA di risposta nella policy del prodotto."
      },
      {
        q: "Posso annullare quando voglio?",
        a: "Sì. L’abbonamento si mette in pausa subito e mantieni l’accesso fino alla fine del ciclo di fatturazione. Nessuna email di recupero, nessun attrito."
      }
    ]
  }
};

export function pricingCopy(lang: Lang): PricingCopy {
  return PRICING_COPY[lang] ?? PRICING_COPY.pt;
}
