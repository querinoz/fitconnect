import type { Lang } from "./types";

/** Copy for framework-level pages (404 and the root error boundary). */
export type SystemPagesCopy = {
  notFoundCode: string;
  notFoundTitle: string;
  notFoundBody: string;
  goHome: string;
  goBack: string;
  errorTitle: string;
  errorBody: string;
  tryAgain: string;
};

export const SYSTEM_PAGES_COPY: Record<Lang, SystemPagesCopy> = {
  pt: {
    notFoundCode: "Erro 404",
    notFoundTitle: "Página não encontrada",
    notFoundBody: "Este endereço não existe ou foi movido. Volta ao início para continuar.",
    goHome: "Ir para o início",
    goBack: "Voltar",
    errorTitle: "Algo correu mal",
    errorBody: "Não foi possível mostrar esta página. Tenta novamente.",
    tryAgain: "Tentar novamente"
  },
  en: {
    notFoundCode: "Error 404",
    notFoundTitle: "Page not found",
    notFoundBody: "This address does not exist or has moved. Go back to the start to continue.",
    goHome: "Go to start",
    goBack: "Go back",
    errorTitle: "Something went wrong",
    errorBody: "This page could not be shown. Please try again.",
    tryAgain: "Try again"
  },
  es: {
    notFoundCode: "Error 404",
    notFoundTitle: "Página no encontrada",
    notFoundBody: "Esta dirección no existe o se ha movido. Vuelve al inicio para continuar.",
    goHome: "Ir al inicio",
    goBack: "Volver",
    errorTitle: "Algo ha salido mal",
    errorBody: "No se ha podido mostrar esta página. Inténtalo de nuevo.",
    tryAgain: "Intentar de nuevo"
  },
  fr: {
    notFoundCode: "Erreur 404",
    notFoundTitle: "Page introuvable",
    notFoundBody: "Cette adresse n’existe pas ou a été déplacée. Revenez à l’accueil pour continuer.",
    goHome: "Aller à l’accueil",
    goBack: "Retour",
    errorTitle: "Un problème est survenu",
    errorBody: "Impossible d’afficher cette page. Réessayez.",
    tryAgain: "Réessayer"
  },
  de: {
    notFoundCode: "Fehler 404",
    notFoundTitle: "Seite nicht gefunden",
    notFoundBody: "Diese Adresse existiert nicht oder wurde verschoben. Geh zurück zum Start.",
    goHome: "Zum Start",
    goBack: "Zurück",
    errorTitle: "Etwas ist schiefgelaufen",
    errorBody: "Diese Seite konnte nicht angezeigt werden. Bitte versuch es erneut.",
    tryAgain: "Erneut versuchen"
  },
  it: {
    notFoundCode: "Errore 404",
    notFoundTitle: "Pagina non trovata",
    notFoundBody: "Questo indirizzo non esiste o è stato spostato. Torna all’inizio per continuare.",
    goHome: "Vai all’inizio",
    goBack: "Indietro",
    errorTitle: "Qualcosa è andato storto",
    errorBody: "Impossibile mostrare questa pagina. Riprova.",
    tryAgain: "Riprova"
  }
};

export function systemPagesCopy(lang: Lang): SystemPagesCopy {
  return SYSTEM_PAGES_COPY[lang] ?? SYSTEM_PAGES_COPY.en;
}
