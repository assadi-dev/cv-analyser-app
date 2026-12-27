const LABELS: Record<string, string> = {
  credential: "Adresse e-mail et mot de passe",
  google: "Compte Google",
  linkedin: "Compte LinkedIn",
}

/** "Adresse e-mail et mot de passe, compte Google" */
export function describeSignInMethods(methods: string[]): string {
  const [first, ...others] = [...new Set(methods.map((id) => LABELS[id] ?? id))]
  return [first, ...others.map((label) => label.replace(/^Compte/, "compte"))].filter(Boolean).join(", ")
}
