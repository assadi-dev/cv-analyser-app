/** Two letters at most: the first and last word of the name, or the start of the address. */
export function initials(name: string, email: string) {
  const words = name.trim().split(/\s+/).filter(Boolean)
  const kept = words.length > 1 ? [words[0]!, words.at(-1)!] : [words[0] ?? email]
  return kept.map((word) => Array.from(word)[0] ?? "").join("").toLocaleUpperCase("fr")
}
