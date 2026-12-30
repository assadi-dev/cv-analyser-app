// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest"
import type { ApiTokens } from "@/lib/api-session/accounts"
import { api, calls, callsTo, json, newTokens, refusal, resetWorld, tables } from "./world"

const { rows } = vi.hoisted(() => {
  process.env.BETTER_AUTH_SECRET = "a-secret-for-the-tests-32-characters-long"
  process.env.GOOGLE_CLIENT_ID = "google-client"
  process.env.GOOGLE_CLIENT_SECRET = "google-secret"
  process.env.WEB_SERVER_KEY = "k".repeat(32)
  return { rows: new Map<string, { tokens: ApiTokens; expiresAt: number }>() }
})
vi.mock("@/db/client", () => ({ db: {} }))
vi.mock("better-auth/adapters/drizzle", async () => {
  const { memoryAdapter } = await import("better-auth/adapters/memory")
  const { tables } = await import("./world")
  return { drizzleAdapter: () => memoryAdapter(tables) }
})
/** The same contract as the real one, without the database: see store.test.ts. */
vi.mock("@/lib/api-session/store", () => {
  const keep = (id: string, tokens: ApiTokens) =>
    void rows.set(id, { tokens, expiresAt: Date.now() + tokens.expires_in * 1000 - 30_000 })
  const isFresh = (row: { expiresAt: number }) => row.expiresAt > Date.now()
  return {
    saveTokens: async (id: string, tokens: ApiTokens) => keep(id, tokens),
    readFreshToken: async (id: string) => {
      const row = rows.get(id)
      return row && isFresh(row) ? row.tokens.access_token : null
    },
    renewTokens: async (id: string, renew: (token: string) => Promise<ApiTokens | null>, refused?: string) => {
      const row = rows.get(id)
      if (!row) return null
      if (isFresh(row) && row.tokens.access_token !== refused) return row.tokens.access_token
      const tokens = await renew(row.tokens.refresh_token)
      if (tokens) keep(id, tokens)
      return tokens?.access_token ?? null
    },
    takeRefreshToken: async (id: string) => {
      const row = rows.get(id)
      rows.delete(id)
      return row?.tokens.refresh_token ?? null
    },
    forgetUserTokens: async () => rows.clear(),
  }
})

import { ApiRequestError } from "@/lib/api"
import { withApiSession } from "@/lib/api-session/with-api-session"
import { auth } from "@/lib/auth"

const ORIGIN = "http://localhost:3000"

/** A browser: it sends back the cookies it was given. */
function browser(address = "203.0.113.7") {
  const cookies = new Map<string, string>()
  const headers = () => {
    const result = new Headers({ origin: ORIGIN, "x-forwarded-for": address })
    if (cookies.size) result.set("cookie", [...cookies].map(([name, value]) => `${name}=${value}`).join("; "))
    return result
  }
  async function send(path: string, body?: unknown) {
    const init = body === undefined
      ? { headers: headers() }
      : { method: "POST", body: JSON.stringify(body), headers: new Headers([...headers(), ["content-type", "application/json"]]) }
    const response = await auth.handler(new Request(`${ORIGIN}/api/auth${path}`, init))
    for (const line of response.headers.getSetCookie()) {
      const [pair = "", ...attributes] = line.split("; ")
      const [name = "", ...value] = pair.split("=")
      if (attributes.some((attribute) => attribute.toLowerCase() === "max-age=0")) cookies.delete(name)
      else cookies.set(name, value.join("="))
    }
    return response
  }
  return {
    send,
    headers,
    session: async () => (await send("/get-session")).json(),
    signUp: (more = {}) =>
      send("/sign-up/api", { email: "Camille@example.com", password: "Exemple2026", firstName: "Camille", lastName: "Du Pont", ...more }),
    signIn: (more = {}) => send("/sign-in/api", { email: "camille@example.com", password: "Exemple2026", rememberMe: true, ...more }),
    async google() {
      const { url } = await (await send("/sign-in/social", {
        provider: "google", callbackURL: "/analyser", newUserCallbackURL: "/dashboard", errorCallbackURL: "/login",
      })).json()
      const state = new URL(url).searchParams.get("state")
      return (await send(`/callback/google?code=c&state=${state}`)).headers.get("location") ?? ""
    },
  }
}

const readMe = (options: { headers: { Authorization: string } }) => Promise.resolve(options.headers.Authorization)

beforeEach(() => {
  vi.useRealTimers()
  vi.spyOn(console, "error").mockImplementation(() => {})
  rows.clear()
  resetWorld()
})

describe("sign-up", () => {
  it("creates the account in the API and opens the session", async () => {
    const page = browser()
    expect((await page.signUp()).status).toBe(200)
    expect(callsTo("/auth/register")[0]?.body).toEqual({
      email: "Camille@example.com", password: "Exemple2026", first_name: "Camille", last_name: "Du Pont",
    })
    expect((await page.session()).user).toMatchObject({ email: "camille@example.com", name: "Camille Du Pont" })
  })

  it("gives the API the job title, when there is one", async () => {
    await browser().signUp({ professionalTitle: "Développeur backend" })
    expect(callsTo("/auth/register")[0]?.body).toMatchObject({ professional_title: "Développeur backend" })
  })

  it("keeps no password, and shows no token of the API to the browser", async () => {
    const page = browser()
    const answer = await (await page.signUp()).text()
    const { tokens } = [...rows.values()][0]!
    const seen = answer + JSON.stringify(await page.session()) + page.headers().get("cookie")
    expect(seen).not.toContain(tokens.access_token)
    expect(seen).not.toContain(tokens.refresh_token)
    expect(JSON.stringify(tables)).not.toContain("Exemple2026")
    expect(tables.account?.[0]).toMatchObject({ providerId: "credential" })
    expect(tables.account?.[0]?.password ?? null).toBeNull()
  })

  it.each([
    [409, "DUPLICATE_ENTITY", {}, { code: "USER_ALREADY_EXISTS" }],
    [422, "VALIDATION_ERROR", {}, { code: "INVALID_ACCOUNT" }],
    [429, "RATE_LIMIT_EXCEEDED", { retry_after: 840 }, { code: "TOO_MANY_ATTEMPTS", retryAfter: 840 }],
  ])("passes on a refusal of the API (%i), and creates nothing", async (status, code, context, expected) => {
    api["/auth/register"] = () => refusal(status, code, context)
    const response = await browser().signUp()
    expect(response.status).toBe(status)
    expect(await response.json()).toMatchObject(expected)
    expect(tables.user).toEqual([])
    expect(tables.session).toEqual([])
  })
})

describe("sign-in with a password", () => {
  it("finds the user again, with one entry per method", async () => {
    await browser().signUp()
    expect((await browser().signIn()).status).toBe(200)
    expect(tables.user).toHaveLength(1)
    expect(tables.account).toHaveLength(1)
    expect(callsTo("/account/me")).toHaveLength(0)
  })

  it("knows the name of a user who comes from the mobile app", async () => {
    const page = browser()
    await page.signIn()
    expect((await page.session()).user.name).toBe("Camille Roy")
  })

  it("refuses a wrong password without opening anything", async () => {
    api["/auth/login"] = () => refusal(401, "INVALID_CREDENTIALS")
    const page = browser()
    const response = await page.signIn()
    expect(response.status).toBe(401)
    expect((await response.json()).code).toBe("INVALID_EMAIL_OR_PASSWORD")
    expect(await page.session()).toBeNull()
  })

  it("does not blame the password when the API is down", async () => {
    api["/auth/login"] = () => { throw new TypeError("fetch failed") }
    expect((await browser().signIn()).status).toBe(502)
  })

  it("closes the session of the API when the web one cannot open", async () => {
    api["/account/me"] = () => refusal(500, "INTERNAL_ERROR")
    expect((await browser().signIn()).ok).toBe(false)
    expect(callsTo("/auth/logout")).toHaveLength(1)
  })

  it("lasts as long as the browser when the box is not ticked", async () => {
    const response = await browser().signIn({ rememberMe: false })
    expect(response.headers.getSetCookie().find((line) => line.includes("session_token"))).not.toMatch(/max-age/i)
  })

  it("tells the API who is trying, with the key that proves it", async () => {
    await browser("198.51.100.9").signIn()
    const { headers } = callsTo("/auth/login")[0]!
    expect(headers.get("x-visitor-address")).toBe("198.51.100.9")
    expect(headers.get("x-web-key")).toBe("k".repeat(32))
  })

  it("leaves better-auth's own password endpoints closed", async () => {
    const body = { email: "camille@example.com", password: "Exemple2026", name: "Camille", username: "camille" }
    for (const path of ["/sign-up/email", "/sign-in/email", "/sign-in/username", "/change-password", "/reset-password", "/link-social"]) {
      expect((await browser().send(path, body)).ok, path).toBe(false)
    }
    expect(tables.user).toEqual([])
    expect(calls).toEqual([])
  })
})

describe("a forgotten password", () => {
  const ask = (page = browser()) => page.send("/forgot-password/api", { email: "camille@example.com" })
  const choose = (page = browser()) => page.send("/reset-password/api", { token: "t-1", password: "Nouveau2026" })

  it("passes the request on, for the visitor and not for this server", async () => {
    expect((await ask(browser("198.51.100.9"))).status).toBe(200)
    const { body, headers } = callsTo("/auth/forgot-password")[0]!
    expect(body).toEqual({ email: "camille@example.com" })
    expect(headers.get("x-visitor-address")).toBe("198.51.100.9")
  })

  it("passes the new password on, and signs nobody in", async () => {
    const page = browser()
    expect((await choose(page)).status).toBe(200)
    expect(callsTo("/auth/reset-password")[0]?.body).toEqual({ token: "t-1", password: "Nouveau2026" })
    expect(await page.session()).toBeNull()
    expect(JSON.stringify(tables)).not.toContain("Nouveau2026")
  })

  it("says when the link is dead, or when to wait", async () => {
    api["/auth/reset-password"] = () => refusal(400, "INVALID_RESET_LINK")
    const dead = await choose()
    expect([dead.status, (await dead.json()).code]).toEqual([400, "INVALID_RESET_LINK"])

    api["/auth/forgot-password"] = () => refusal(429, "RATE_LIMIT_EXCEEDED", { retry_after: 840 })
    expect(await (await ask()).json()).toMatchObject({ code: "TOO_MANY_ATTEMPTS", retryAfter: 840 })
  })
})

describe("confirming the address", () => {
  const confirm = (page = browser()) => page.send("/verify-email/api", { token: "t-1" })

  it("passes the link on, and signs nobody in", async () => {
    const page = browser("198.51.100.9")
    expect((await confirm(page)).status).toBe(200)
    const { body, headers } = callsTo("/auth/verify-email")[0]!
    expect(body).toEqual({ token: "t-1" })
    expect(headers.get("x-visitor-address")).toBe("198.51.100.9")
    expect(await page.session()).toBeNull()
  })

  it("says when the link is dead", async () => {
    api["/auth/verify-email"] = () => refusal(400, "INVALID_VERIFICATION_LINK")
    const dead = await confirm()
    expect([dead.status, (await dead.json()).code]).toEqual([400, "INVALID_VERIFICATION_LINK"])
  })
})

describe("sign-in with Google", () => {
  it("shows Google's proof to the API, then keeps none of Google's tokens", async () => {
    const page = browser()
    expect(await page.google()).toMatch(/\/dashboard$/)
    expect(callsTo("/auth/google")[0]?.body.id_token).toMatch(/^e30\./)
    expect((await page.session()).user.email).toBe("camille@gmail.com")
    expect(await withApiSession(page.headers(), readMe)).toMatch(/^Bearer access-/)

    expect(await browser().google()).toMatch(/\/analyser$/)
    expect(callsTo("/auth/google")).toHaveLength(2)
    expect(tables.account).toHaveLength(1)
    expect(JSON.stringify(tables)).not.toMatch(/google-access|google-refresh|e30\./)
  })

  it("follows the API when it links an account that has a password", async () => {
    await browser().signUp({ email: "camille@gmail.com" })
    expect(await browser().google()).toMatch(/\/analyser$/)
    expect(tables.user).toHaveLength(1)
    expect(tables.account?.map(({ providerId }) => providerId).sort()).toEqual(["credential", "google"])
  })

  it.each([
    [409, "GOOGLE_ACCOUNT_NOT_LINKED", "account_not_linked"],
    [502, "AUTH_SERVICE_ERROR", "google_refused"],
  ])("goes back to the login page when the API refuses (%i)", async (status, code, expected) => {
    await browser().signUp({ email: "camille@gmail.com" })
    const before = JSON.stringify([tables.user, tables.account, tables.session])
    api["/auth/google"] = () => refusal(status, code)
    const page = browser()
    expect(await page.google()).toContain(`/login?error=${expected}`)
    expect(await page.session()).toBeNull()
    expect(JSON.stringify([tables.user, tables.account, tables.session])).toBe(before)
  })
})

describe("the token of the API", () => {
  /** Signed in, with a token that has just expired. */
  async function expired() {
    api["/auth/login"] = () => json(newTokens(0))
    const page = browser()
    await page.signIn()
    return page
  }

  it("is renewed without the user noticing", async () => {
    const page = await expired()
    const token = await withApiSession(page.headers(), readMe)
    expect(callsTo("/auth/refresh")).toHaveLength(1)
    expect(await withApiSession(page.headers(), readMe)).toBe(token)
    expect(callsTo("/auth/refresh")).toHaveLength(1)
  })

  it("is renewed once for all the calls of a page", async () => {
    const page = await expired()
    api["/auth/refresh"] = async () => {
      // Long enough for every call to find the token expired.
      await new Promise((resolve) => setTimeout(resolve, 50))
      return json(newTokens())
    }
    const tokens = await Promise.all(Array.from({ length: 8 }, () => withApiSession(page.headers(), readMe)))
    expect(new Set(tokens).size).toBe(1)
    expect(callsTo("/auth/refresh")).toHaveLength(1)
  })

  it("ends the web session once the API has closed its own", async () => {
    const page = await expired()
    api["/auth/refresh"] = () => refusal(401, "INVALID_TOKEN")
    await expect(withApiSession(page.headers(), readMe)).rejects.toMatchObject({ status: 401 })
    expect(await page.session()).toBeNull()
  })

  it("survives an outage of the API", async () => {
    const page = await expired()
    api["/auth/refresh"] = () => refusal(503, "DOWN")
    await expect(withApiSession(page.headers(), readMe)).rejects.toMatchObject({ status: 503 })
    expect(await page.session()).not.toBeNull()
    api["/auth/refresh"] = () => json(newTokens())
    expect(await withApiSession(page.headers(), readMe)).toMatch(/^Bearer access-/)
  })

  it("is checked when a call is refused before it expires", async () => {
    const page = browser()
    await page.signIn()
    const refused = () => Promise.reject(new ApiRequestError(401, "INVALID_TOKEN", "x"))
    await expect(withApiSession(page.headers(), refused)).rejects.toMatchObject({ status: 401 })
    expect(await page.session()).not.toBeNull()

    api["/auth/refresh"] = () => refusal(401, "INVALID_TOKEN")
    await expect(withApiSession(page.headers(), refused)).rejects.toMatchObject({ status: 401 })
    expect(await page.session()).toBeNull()
  })

  it("asks a session opened before this version to sign in again", async () => {
    const page = browser()
    await page.signIn()
    rows.clear()
    await expect(withApiSession(page.headers(), readMe)).rejects.toMatchObject({ status: 401 })
    expect(await page.session()).toBeNull()
  })

  it("is not given to a visitor", async () => {
    const call = vi.fn()
    await expect(withApiSession(new Headers(), call)).rejects.toMatchObject({ status: 401 })
    expect(call).not.toHaveBeenCalled()
  })
})

describe("leaving", () => {
  it("signs out of the API too", async () => {
    const page = browser()
    await page.signIn()
    const { refresh_token } = [...rows.values()][0]!.tokens
    await page.send("/sign-out", {})
    expect(callsTo("/auth/logout")[0]?.body).toEqual({ refresh_token })
    expect(await page.session()).toBeNull()
  })

  it("signs out of the browser even when the API is down", async () => {
    const page = browser()
    await page.signIn()
    api["/auth/logout"] = () => { throw new TypeError("fetch failed") }
    expect((await page.send("/sign-out", {})).status).toBe(200)
    expect(await page.session()).toBeNull()
  })

  it("deletes the account in the API, then here", async () => {
    const page = browser()
    await page.signUp()
    expect((await page.send("/delete-user", {})).status).toBe(200)
    const removal = callsTo("/account/remove")[0]
    expect(removal?.body).toEqual({ confirm: true })
    expect(removal?.headers.get("authorization")).toMatch(/^Bearer access-/)
    expect([tables.user, tables.session, tables.account]).toEqual([[], [], []])
  })

  it.each([
    ["the API fails", () => { api["/account/remove"] = () => refusal(500, "INTERNAL_ERROR") }],
    ["the API is down", () => { api["/account/remove"] = () => { throw new TypeError("fetch failed") } }],
    ["the session of the API is over", () => rows.clear()],
  ])("deletes nothing here when %s", async (_, given) => {
    const page = browser()
    await page.signUp()
    given()
    const response = await page.send("/delete-user", {})
    expect(response.ok).toBe(false)
    expect((await response.json()).message).toMatch(/données|session/)
    expect(tables.user).toHaveLength(1)
  })
})

describe("a new address", () => {
  const change = (on: ReturnType<typeof browser>, email = "new@example.com") =>
    on.send("/email-change/api", { email, password: "Exemple2026" })

  it("asks the API as the user, then signs in with the same user", async () => {
    const here = browser()
    await here.signUp()

    expect((await change(here)).status).toBe(200)

    expect(callsTo("/account/email")[0]!.headers.get("authorization")).toMatch(/^Bearer access-/)
    expect((await here.session()).user.email).toBe("new@example.com")
    await browser().signIn({ email: "new@example.com" })
    expect(tables.user).toHaveLength(1)
  })

  it("signs the other browsers out", async () => {
    const [here, there] = [browser(), browser()]
    await here.signUp()
    await there.signIn()

    await change(here)

    expect(tables.session).toHaveLength(1)
    expect(await there.session()).toBeNull()
    expect(await here.session()).not.toBeNull()
  })

  it("never removes a leftover user that had the address: that would erase the account", async () => {
    await browser().signUp({ email: "new@example.com" })
    const here = browser()
    await here.signUp()

    expect((await change(here)).status).toBe(200)

    expect(callsTo("/account/remove")).toHaveLength(0)
    expect(tables.user!.filter(({ email }) => email === "new@example.com")).toHaveLength(1)
  })

  it("changes nothing when the API refuses", async () => {
    const here = browser()
    await here.signUp()
    api["/account/email"] = () => refusal(400, "INVALID_PASSWORD")

    const response = await change(here)

    expect(response.status).toBe(400)
    expect((await response.json()).code).toBe("INVALID_PASSWORD")
    expect((await here.session()).user.email).toBe("camille@example.com")
  })

  it("needs a session", async () => {
    expect((await change(browser())).status).toBe(401)
    expect(callsTo("/account/email")).toHaveLength(0)
  })
})
