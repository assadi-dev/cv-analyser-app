/** "Développement" -> "developpement", as the API does before comparing words. */
export const foldWord = (word: string) => word.toLowerCase().normalize("NFKD").replace(/\p{M}/gu, "")

const WORD = /\p{L}[\p{L}\p{M}\p{N}+#._-]*/gu
/** Punctuation inside a word ("node.js"), noise at its end. */
const TRAILING = /[._-]+$/

export interface OfferWord {
  /** The most frequent spelling. */
  label: string
  count: number
}

export const capitalize = (word: string) => word.charAt(0).toUpperCase() + word.slice(1)

/** The words of a text by folded form: how they are written, and how often. */
export function indexWords(text: string): Map<string, OfferWord> {
  const spellings = new Map<string, Map<string, number>>()
  for (const [raw] of text.matchAll(WORD)) {
    const word = raw.replace(TRAILING, "")
    const counts = spellings.get(foldWord(word)) ?? new Map<string, number>()
    counts.set(word, (counts.get(word) ?? 0) + 1)
    spellings.set(foldWord(word), counts)
  }

  return new Map(
    [...spellings].map(([folded, counts]) => {
      const entries = [...counts]
      const [label] = entries.reduce((best, entry) => (entry[1] > best[1] ? entry : best))
      return [folded, { label: capitalize(label), count: entries.reduce((sum, [, count]) => sum + count, 0) }]
    }),
  )
}

/** The API's words as the offer writes them. */
export function labelWords(words: string[], offer: string): string[] {
  const index = indexWords(offer)
  return words.map((word) => index.get(word)?.label ?? capitalize(word))
}
