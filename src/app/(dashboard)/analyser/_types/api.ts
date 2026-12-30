import type { Analyse } from "@/types"

export interface AnalyseDetailsApiResponse extends Analyse {
  ai_provider: string
  ai_model: string
  created_at: string
  updated_at: string
}

export interface MessageApiResponse {
  id: string
  conversation_id: string
  role: "user" | "assistant"
  content: string
  /** What the model thought before answering; null for a model that does not think. */
  reasoning?: string | null
  /** The answer was cut short. */
  is_partial?: boolean
  created_at: string
}

export interface ChatHistoryApiResponse {
  messages: MessageApiResponse[]
}

/** The model of a conversation, how much it can hold, and how much of it is taken. */
export interface ChatContextApiResponse {
  /** null before the first message: the conversation does not exist yet. */
  conversation_id: string | null
  provider: string
  model: string
  /** In tokens; null when the service does not publish it (OpenAI) or does not answer. */
  context_window: number | null
  /** An estimate of the next prompt, not a count from the service. */
  used_tokens: number
  /** null when the size of the window is unknown. */
  usage_percent: number | null
}

/** `cancelled` is false when it is too late: the result is kept. */
export interface AnalyseStopApiResponse {
  cancelled: boolean
  message: string | null
}
