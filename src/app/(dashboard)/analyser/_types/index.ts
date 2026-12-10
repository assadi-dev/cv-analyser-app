import type { SSEResultEvent } from "@/types"

/** Résultat d'analyse affiché par l'UI (construit à partir des événements SSE). */
export type AnalyseResult = SSEResultEvent

/** Entrée du détail des scores (ATS, compétences, expérience). */
export interface ScoreItem {
  label: string
  value: number
}


export type ChatMessageRole = "user" | "assistant" | "system"

export type ChatMessageItem = {
  id: string
  role: ChatMessageRole
  content: string
  timestamp: string
  /**
   * What the model thought before answering, when it sends it. The chat stream
   * does not carry it yet, so today only the "thinking" indicator shows.
   */
  reasoning?: string
}