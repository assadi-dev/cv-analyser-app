export interface ChatMessageItem {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: string
  /** What the model thought before answering, when it sends it. */
  reasoning?: string
}

/**
 * - `covered`: the CV has the word;
 * - `todo`: it lacks it;
 * - `added`, `skipped`: it lacks it, and the user said what they did about it.
 */
export type DemandState = "covered" | "todo" | "added" | "skipped"

/** Something the offer asks for. The API gives a word, without accents or capitals. */
export interface Demand {
  /** The word as the API gives it. */
  id: string
  /** The word as the offer writes it. */
  label: string
  state: DemandState
  /** How many times the offer says it. */
  mentions: number
  advice: { title: string; text: string }
}
