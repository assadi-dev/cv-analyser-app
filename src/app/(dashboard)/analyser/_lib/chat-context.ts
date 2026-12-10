import type { ChatContextApiResponse } from "../_types/api"

/**
 * A token count the way model cards write it: 5.2K, 32K, 1M.
 *
 * Context windows are advertised in two systems: 32 768 and 40 960 are "32K" and
 * "40K" (multiples of 1024), 128 000 and 200 000 are "128K" and "200K". A round
 * thousand is read as decimal first — 128 000 is also a multiple of 1024, and
 * dividing it that way would print "125K" — then a multiple of 1024 as binary,
 * so 32 768 does not print as "32.8K", which no model page says.
 */
export function formatTokens(count: number): string {
  const binary = count % 1000 !== 0 && count % 1024 === 0
  const [thousand, million] = binary ? [1024, 1024 ** 2] : [1000, 1_000_000]
  const trim = (value: number) => String(Math.round(value * 10) / 10)

  if (count >= million) return `${trim(count / million)}M`
  if (count >= thousand) return `${trim(count / thousand)}K`
  return String(Math.max(0, Math.round(count)))
}

const PROVIDER_LABELS: Record<string, string> = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  groq: "Groq",
  mistral: "Mistral",
  openrouter: "OpenRouter",
  ollama: "Ollama",
}

/** The provider as its brand writes it; an id this app does not know is shown as is. */
export function providerLabel(provider: string): string {
  return PROVIDER_LABELS[provider] ?? provider
}

export type ContextLevel = "ok" | "high" | "full"

/** How worried the gauge should look: it turns amber near the limit, red at it. */
export function contextLevel(percent: number | null): ContextLevel {
  if (percent === null) return "ok"
  if (percent >= 90) return "full"
  if (percent >= 75) return "high"
  return "ok"
}

/** "16 %" — whole numbers read better than 15.7 % for an estimate. */
export function formatPercent(percent: number): string {
  return `${Math.round(percent)} %`
}

/** The ring is a share of a circle: it cannot show more than all of it. */
export function ringFill(percent: number | null): number {
  if (percent === null || Number.isNaN(percent)) return 0
  return Math.min(100, Math.max(0, percent))
}

/** The screen-reader / tooltip sentence for the ring button. */
export function contextSummary(context: ChatContextApiResponse | undefined): string {
  if (!context) return "Fenêtre de contexte"
  if (context.usage_percent === null || context.context_window === null) {
    return `Fenêtre de contexte : ${formatTokens(context.used_tokens)} utilisés`
  }
  return `Fenêtre de contexte : ${formatPercent(context.usage_percent)} utilisé`
}
