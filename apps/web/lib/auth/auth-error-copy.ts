import type { Lang } from "@/lib/i18n";

/** Stable auth failure codes. The UI shows localized copy, never a provider's English message. */
export type AuthErrorCode =
  | "invalid_credentials"
  | "cancelled"
  | "network"
  | "configuration"
  | "configuration_env"
  | "no_account"
  | "email_in_use"
  | "provider"
  | "method_unavailable"
  | "magic_unavailable"
  | "terms";

export const AUTH_ERROR_COPY: Record<Lang, Record<AuthErrorCode, string>> = {
  pt: {
    invalid_credentials: "Email ou palavra-passe inválidos.",
    cancelled: "Início de sessão cancelado.",
    network: "Erro de rede. Tenta outra vez.",
    configuration: "O início de sessão não está configurado.",
    configuration_env: "A autenticação não está configurada neste ambiente. Contacta o suporte.",
    no_account: "Não existe conta para este método.",
    email_in_use: "Já existe uma conta com este email.",
    provider: "Não foi possível concluir o início de sessão.",
    method_unavailable: "Este método de início de sessão ainda não está disponível.",
    magic_unavailable: "O link mágico não está disponível no modo demo.",
    terms: "Aceita os termos para criares conta."
  },
  en: {
    invalid_credentials: "Invalid email or password.",
    cancelled: "Sign-in was cancelled.",
    network: "Network error. Try again.",
    configuration: "Sign-in is not configured.",
    configuration_env: "Authentication is not configured for this environment. Contact support.",
    no_account: "No account available for this provider.",
    email_in_use: "An account already exists for this email.",
    provider: "Could not complete sign-in.",
    method_unavailable: "This sign-in method is not available yet.",
    magic_unavailable: "Magic link is not available in demo mode.",
    terms: "Accept the terms to create an account."
  },
  es: {
    invalid_credentials: "Email o contraseña no válidos.",
    cancelled: "Inicio de sesión cancelado.",
    network: "Error de red. Inténtalo de nuevo.",
    configuration: "El inicio de sesión no está configurado.",
    configuration_env: "La autenticación no está configurada en este entorno. Contacta con soporte.",
    no_account: "No hay ninguna cuenta para este método.",
    email_in_use: "Ya existe una cuenta con este email.",
    provider: "No se pudo completar el inicio de sesión.",
    method_unavailable: "Este método de inicio de sesión aún no está disponible.",
    magic_unavailable: "El enlace mágico no está disponible en modo demo.",
    terms: "Acepta los términos para crear una cuenta."
  },
  fr: {
    invalid_credentials: "Email ou mot de passe invalide.",
    cancelled: "Connexion annulée.",
    network: "Erreur réseau. Réessaie.",
    configuration: "La connexion n’est pas configurée.",
    configuration_env: "L’authentification n’est pas configurée dans cet environnement. Contacte le support.",
    no_account: "Aucun compte pour cette méthode.",
    email_in_use: "Un compte existe déjà avec cet email.",
    provider: "Impossible de finaliser la connexion.",
    method_unavailable: "Cette méthode de connexion n’est pas encore disponible.",
    magic_unavailable: "Le lien magique n’est pas disponible en mode démo.",
    terms: "Accepte les conditions pour créer un compte."
  },
  de: {
    invalid_credentials: "E-Mail oder Passwort ungültig.",
    cancelled: "Anmeldung abgebrochen.",
    network: "Netzwerkfehler. Bitte erneut versuchen.",
    configuration: "Die Anmeldung ist nicht konfiguriert.",
    configuration_env: "Die Authentifizierung ist in dieser Umgebung nicht konfiguriert. Wende dich an den Support.",
    no_account: "Für diese Methode gibt es kein Konto.",
    email_in_use: "Für diese E-Mail existiert bereits ein Konto.",
    provider: "Die Anmeldung konnte nicht abgeschlossen werden.",
    method_unavailable: "Diese Anmeldemethode ist noch nicht verfügbar.",
    magic_unavailable: "Der Magic Link ist im Demo-Modus nicht verfügbar.",
    terms: "Akzeptiere die Bedingungen, um ein Konto zu erstellen."
  },
  it: {
    invalid_credentials: "Email o password non validi.",
    cancelled: "Accesso annullato.",
    network: "Errore di rete. Riprova.",
    configuration: "L’accesso non è configurato.",
    configuration_env: "L’autenticazione non è configurata in questo ambiente. Contatta il supporto.",
    no_account: "Nessun account per questo metodo.",
    email_in_use: "Esiste già un account con questa email.",
    provider: "Impossibile completare l’accesso.",
    method_unavailable: "Questo metodo di accesso non è ancora disponibile.",
    magic_unavailable: "Il link magico non è disponibile in modalità demo.",
    terms: "Accetta i termini per creare un account."
  }
};

export function authErrorText(lang: Lang, code: AuthErrorCode | undefined | null): string {
  const table = AUTH_ERROR_COPY[lang] ?? AUTH_ERROR_COPY.pt;
  return table[code ?? "provider"] ?? table.provider;
}
