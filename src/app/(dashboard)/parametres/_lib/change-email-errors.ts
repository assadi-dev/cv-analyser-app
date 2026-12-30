const MESSAGES: Record<string, { field?: "email" | "password"; message: string }> = {
  INVALID_PASSWORD: { field: "password", message: "Ce n'est pas votre mot de passe." },
  USER_ALREADY_EXISTS: { field: "email", message: "Un compte utilise déjà cette adresse." },
  EMAIL_UNCHANGED: { field: "email", message: "C'est déjà votre adresse." },
  INVALID_ACCOUNT: { field: "email", message: "Cette adresse n'est pas acceptée." },
  EMAIL_CHANGE_NOT_ALLOWED: { message: "L'adresse de ce compte ne peut pas être modifiée." },
  TOO_MANY_ATTEMPTS: { message: "Trop d'essais. Réessayez dans quelques minutes." },
  SESSION_OVER: { message: "Votre session a expiré. Reconnectez-vous, puis réessayez." },
}

/** Under which field to say it, when it is about one. */
export const describeChangeEmailError = (code: string | undefined) =>
  MESSAGES[code ?? ""] ?? { message: "Vérifiez votre connexion, puis réessayez." }
