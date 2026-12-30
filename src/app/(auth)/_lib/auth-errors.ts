const NETWORK = "Le serveur ne répond pas. Vérifiez votre connexion, puis réessayez."
const UNKNOWN_LOGIN = "La connexion a échoué. Réessayez dans un instant."
const UNKNOWN_REGISTER = "Votre compte n'a pas pu être créé. Réessayez dans un instant."

const UNKNOWN_FORGOT = "Votre demande n'a pas pu être envoyée. Réessayez dans un instant."
const UNKNOWN_RESET = "Votre mot de passe n'a pas pu être modifié. Réessayez dans un instant."
const UNKNOWN_CONFIRM = "Votre adresse n'a pas pu être confirmée. Réessayez dans un instant."

/** What better-auth's client returns when a call fails. */
export interface AuthClientError {
  code?: string
  status?: number
  /** In seconds, when the API says how long to wait. */
  retryAfter?: number
}

export function toAuthError(error: unknown): AuthClientError {
  return typeof error === "object" && error !== null ? (error as AuthClientError) : {}
}

function tooManyMessage(retryAfter = 60): string {
  const minutes = Math.ceil(retryAfter / 60)
  return `Trop d'essais. Patientez ${minutes > 1 ? `${minutes} minutes` : "une minute"}, puis réessayez.`
}

/** Common to all the forms. No status means the request never got an answer. */
function sharedMessage({ status, retryAfter }: AuthClientError): string | null {
  if (!status) return NETWORK
  return status === 429 ? tooManyMessage(retryAfter) : null
}

/** Never says which of the two is wrong: that would tell who has an account. */
export function loginErrorMessage(error: AuthClientError): string {
  if (error.code === "INVALID_EMAIL_OR_PASSWORD" || error.status === 401) {
    return "Adresse e-mail ou mot de passe incorrect."
  }
  return sharedMessage(error) ?? UNKNOWN_LOGIN
}

export function isExistingAccount(error: AuthClientError): boolean {
  return error.code === "USER_ALREADY_EXISTS"
}

export function registerErrorMessage(error: AuthClientError): string {
  return sharedMessage(error) ?? UNKNOWN_REGISTER
}

export function forgotPasswordErrorMessage(error: AuthClientError): string {
  return sharedMessage(error) ?? UNKNOWN_FORGOT
}

/** Expired, already used, or replaced by a more recent one. */
export function isDeadLink(error: AuthClientError): boolean {
  return error.code === "INVALID_RESET_LINK" || error.code === "INVALID_VERIFICATION_LINK"
}

export function resetPasswordErrorMessage(error: AuthClientError): string {
  return sharedMessage(error) ?? UNKNOWN_RESET
}

export function confirmEmailErrorMessage(error: AuthClientError): string {
  return sharedMessage(error) ?? UNKNOWN_CONFIRM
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
