import { eq, inArray } from "drizzle-orm"
import { symmetricDecrypt, symmetricEncrypt } from "better-auth/crypto"
import { db } from "@/db/client"
import { apiSessions, session } from "@/db/schema"
import type { ApiTokens } from "./accounts"

/** The tokens of the API kept for each web session, encrypted. */

type Row = typeof apiSessions.$inferSelect

/** Renewed a little early, so that a token does not expire on its way to the API. */
const MARGIN_MS = 30_000

const isFresh = (row: Row) => row.accessExpiresAt.getTime() - MARGIN_MS > Date.now()

const encrypt = (data: string) => symmetricEncrypt({ key: process.env.BETTER_AUTH_SECRET!, data })
const decrypt = (data: string) => symmetricDecrypt({ key: process.env.BETTER_AUTH_SECRET!, data })

async function toColumns(tokens: ApiTokens) {
  return {
    accessToken: await encrypt(tokens.access_token),
    refreshToken: await encrypt(tokens.refresh_token),
    // From the duration, not from the date in the token: the clock of the API may differ.
    accessExpiresAt: new Date(Date.now() + tokens.expires_in * 1000),
  }
}

export async function saveTokens(sessionId: string, tokens: ApiTokens): Promise<void> {
  await db.insert(apiSessions).values({ sessionId, ...(await toColumns(tokens)) })
}

/** The access token, unless it is missing or about to expire. */
export async function readFreshToken(sessionId: string): Promise<string | null> {
  const [row] = await db.select().from(apiSessions).where(eq(apiSessions.sessionId, sessionId))
  return row && isFresh(row) ? decrypt(row.accessToken) : null
}

/**
 * Replaces the tokens and gives the new access token, or null when the session
 * is over.
 *
 * The row stays locked until the API has answered. A refresh token sent twice
 * closes the session, so whoever comes second, even from another server, waits
 * and finds the token already renewed. `refused` is a token the API did not
 * accept: it is replaced however fresh it looks.
 */
export function renewTokens(
  sessionId: string,
  renew: (refreshToken: string) => Promise<ApiTokens | null>,
  refused?: string,
): Promise<string | null> {
  return db.transaction(async (tx) => {
    const [row] = await tx.select().from(apiSessions).where(eq(apiSessions.sessionId, sessionId)).for("update")
    if (!row) return null
    if (isFresh(row)) {
      const current = await decrypt(row.accessToken)
      if (current !== refused) return current
    }
    const tokens = await renew(await decrypt(row.refreshToken))
    if (!tokens) return null
    await tx.update(apiSessions).set(await toColumns(tokens)).where(eq(apiSessions.sessionId, sessionId))
    return tokens.access_token
  })
}

/** Forgets the tokens and gives back the refresh token, to close the session of the API. */
export async function takeRefreshToken(sessionId: string): Promise<string | null> {
  const [row] = await db.delete(apiSessions).where(eq(apiSessions.sessionId, sessionId)).returning()
  return row ? decrypt(row.refreshToken) : null
}

export async function forgetUserTokens(userId: string): Promise<void> {
  const sessions = db.select({ id: session.id }).from(session).where(eq(session.userId, userId))
  await db.delete(apiSessions).where(inArray(apiSessions.sessionId, sessions))
}
