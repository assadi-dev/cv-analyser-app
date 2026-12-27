const NETWORK = "Le serveur ne répond pas. Vérifiez votre connexion, puis réessayez."
const TOO_MANY = "Trop d'essais. Patientez une minute, puis réessayez."
const UNKNOWN_LOGIN = "La connexion a échoué. Réessayez dans un instant."
const UNKNOWN_REGISTER = "Votre compte n'a pas pu être créé. Réessayez dans un instant."

/** What better-auth's client returns when a call fails. */
export interface AuthClientError {
  code?: string
  status?: number
}

export function toAuthError(error: unknown): AuthClientError {
  return typeof error === "object" && error !== null ? (error as AuthClientError) : {}
}

/** Common to both forms. No status means the request never got an answer. */
function sharedMessage({ status }: AuthClientError): string | null {
  if (!status) return NETWORK
  return status === 429 ? TOO_MANY : null
}

/** Never says which of the two is wrong: that would tell who has an account. */
export function loginErrorMessage(error: AuthClientError): string {
  if (error.code === "INVALID_EMAIL_OR_PASSWORD" || error.status === 401) {
    return "Adresse e-mail ou mot de passe incorrect."
  }
  return sharedMessage(error) ?? UNKNOWN_LOGIN
}

export function isExistingAccount(error: AuthClientError): boolean {
  return error.code?.startsWith("USER_ALREADY_EXISTS") ?? false
}

export function registerErrorMessage(error: AuthClientError): string {
  return sharedMessage(error) ?? UNKNOWN_REGISTER
}

/**
 * The `error` code Google's return adds to the URL. Only known codes are
 * worded: the text of the URL itself is never shown.
 */
export function googleErrorMessage(code: string): string {
  switch (code) {
    case "access_denied":
      return "Vous avez annulé la connexion avec Google."
    case "account_not_linked":
      return "Cette adresse a déjà un compte. Connectez-vous avec votre mot de passe."
    default:
      return "La connexion avec Google a échoué. Réessayez."
  }
}
