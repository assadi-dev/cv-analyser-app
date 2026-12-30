export interface PasswordRule {
  label: string
  isMet: (password: string) => boolean
}

/** What a new password must contain. The form shows them, the schema enforces them. */
export const PASSWORD_RULES: PasswordRule[] = [
  { label: "8 caractères", isMet: (password) => password.length >= 8 },
  { label: "Une majuscule", isMet: (password) => /\p{Lu}/u.test(password) },
  { label: "Un chiffre", isMet: (password) => /\d/.test(password) },
]

export function isValidPassword(password: string): boolean {
  return PASSWORD_RULES.every((rule) => rule.isMet(password))
}
