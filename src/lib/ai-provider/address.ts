import type { AIProvider } from "@/types"

export const ADDRESS_ERROR = {
  ollama: "Indiquez une adresse qui commence par http.",
  custom: "Indiquez une adresse complète, qui commence par https.",
} as const

const LOCAL_HOSTS = ["localhost", "127.0.0.1", "[::1]"]

/**
 * The same rule as the API. A custom service must use https; http is accepted
 * for a server on this machine, during development only.
 */
export function isValidAddress(provider: AIProvider, value: string): boolean {
  let url: URL
  try {
    url = new URL(value.trim())
  } catch {
    return false
  }
  if (provider === "ollama") return url.protocol === "http:" || url.protocol === "https:"
  if (url.username || url.password || url.search || url.hash) return false
  if (url.protocol === "https:") return true
  return url.protocol === "http:" && LOCAL_HOSTS.includes(url.hostname) && process.env.NODE_ENV !== "production"
}
