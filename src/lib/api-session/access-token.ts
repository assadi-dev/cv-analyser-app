import { ApiRequestError } from "@/lib/api"
import { refreshTokens } from "./accounts"
import { readFreshToken, renewTokens } from "./store"

const renewing = new Map<string, Promise<string | null>>()

async function refreshOrNull(refreshToken: string) {
  try {
    return await refreshTokens(refreshToken)
  } catch (error) {
    // Refused: revoked, expired, or the account is gone. Anything else is an outage.
    if (error instanceof ApiRequestError && error.status === 401) return null
    throw error
  }
}

/**
 * A page asks for several things at once: they share one renewal, and one
 * database connection. The lock in the store covers the other servers.
 */
function renewOnce(sessionId: string, refused?: string): Promise<string | null> {
  const pending =
    renewing.get(sessionId) ??
    renewTokens(sessionId, refreshOrNull, refused).finally(() => renewing.delete(sessionId))
  renewing.set(sessionId, pending)
  return pending
}

/** A token the API accepts for this web session, or null when its own session is over. */
export async function getAccessToken(sessionId: string): Promise<string | null> {
  return (await readFreshToken(sessionId)) ?? renewOnce(sessionId)
}

/** After the API refused `token`: is there another one, or is the session over? */
export async function isSessionOver(sessionId: string, token: string): Promise<boolean> {
  return (await renewOnce(sessionId, token)) === null
}
