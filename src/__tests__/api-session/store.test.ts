// @vitest-environment node
import { eq } from "drizzle-orm"
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"
import type { ApiTokens } from "@/lib/api-session/accounts"

/**
 * What only a real PostgreSQL can show: the lock between two servers. Skipped
 * without TEST_DATABASE_URL, the address of a migrated database. Only touches the
 * rows of its own user.
 */
const url = vi.hoisted(() => {
  process.env.BETTER_AUTH_SECRET = "a-secret-for-the-tests-32-characters-long"
  if (process.env.TEST_DATABASE_URL) process.env.DATABASE_URL = process.env.TEST_DATABASE_URL
  return process.env.TEST_DATABASE_URL
})

const USER = "store-test-user"
const [S1, S2] = ["store-test-1", "store-test-2"]

const tokens = (name: string, expires_in = 900): ApiTokens => ({
  access_token: `access-${name}`, refresh_token: `refresh-${name}`, expires_in,
})

describe.skipIf(!url)("the tokens in the database", () => {
  /** Two copies of the module, each with its own connections, as on two servers. */
  let store: typeof import("@/lib/api-session/store")
  let other: typeof store
  let db: typeof import("@/db/client").db
  let schema: typeof import("@/db/schema")

  const removeUser = () => db.delete(schema.user).where(eq(schema.user.id, USER))
  const removeSessions = () => db.delete(schema.session).where(eq(schema.session.userId, USER))
  const stored = async () => (await db.select().from(schema.apiSessions)).filter(({ sessionId }) => [S1, S2].includes(sessionId))

  beforeAll(async () => {
    store = await import("@/lib/api-session/store")
    ;({ db } = await import("@/db/client"))
    schema = await import("@/db/schema")
    vi.resetModules()
    other = await import("@/lib/api-session/store")
  })
  beforeEach(async () => {
    await removeUser()
    await db.insert(schema.user).values({ id: USER, name: "Camille", email: "store-test@example.invalid" })
    for (const id of [S1, S2]) {
      await db.insert(schema.session).values({ id, token: id, userId: USER, expiresAt: new Date(Date.now() + 1e6) })
    }
  })
  afterAll(async () => void (await removeUser()))

  it("are encrypted", async () => {
    await store.saveTokens(S1, tokens("a"))
    expect(JSON.stringify(await stored())).not.toMatch(/access-a|refresh-a/)
    expect(await store.readFreshToken(S1)).toBe("access-a")
  })

  it("are renewed once when two servers need them at the same time", async () => {
    await store.saveTokens(S1, tokens("old", 10))
    expect(await store.readFreshToken(S1)).toBeNull()
    const renew = vi.fn(async () => {
      await new Promise((resolve) => setTimeout(resolve, 100))
      return tokens("new")
    })
    const found = await Promise.all([store, other, store, other].map(({ renewTokens }) => renewTokens(S1, renew)))
    expect(found).toEqual(Array(4).fill("access-new"))
    expect(renew).toHaveBeenCalledTimes(1)
    expect(renew).toHaveBeenCalledWith("refresh-old")
  })

  it("are replaced when the API refused the token, unless that was already done", async () => {
    await store.saveTokens(S1, tokens("a"))
    const renew = vi.fn(async () => tokens("b"))
    expect(await store.renewTokens(S1, renew, "access-a")).toBe("access-b")
    expect(await store.renewTokens(S1, renew, "access-a")).toBe("access-b")
    expect(renew).toHaveBeenCalledTimes(1)
  })

  it("stay as they are when the API does not answer", async () => {
    await store.saveTokens(S1, tokens("a", 10))
    await expect(store.renewTokens(S1, () => Promise.reject(new Error("down")))).rejects.toThrow("down")
    expect(await store.takeRefreshToken(S1)).toBe("refresh-a")
    expect(await store.takeRefreshToken(S1)).toBeNull()
    expect(await store.renewTokens(S1, async () => tokens("b"))).toBeNull()
  })

  it("go away with the web session, or with the user", async () => {
    for (const id of [S1, S2]) await store.saveTokens(id, tokens(id))
    await removeSessions()
    expect(await stored()).toEqual([])

    await db.insert(schema.session).values({ id: S1, token: S1, userId: USER, expiresAt: new Date() })
    await store.saveTokens(S1, tokens("a"))
    await store.forgetUserTokens("someone-else")
    expect(await stored()).toHaveLength(1)
    await store.forgetUserTokens(USER)
    expect(await stored()).toEqual([])
  })
})
