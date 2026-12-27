import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { ApiRequestError, api } from "@/lib/api"
import { headersStructureFromSession } from "@/lib/apiCall"
import { HOME_PATH, loginUrl, safePath } from "@/lib/login-url"
import { sessionExpiredResponse } from "@/lib/route-session"

describe("safePath", () => {
  it.each(["/candidatures", "/candidatures?page=2#a", "/parametres?section=ai"])("keeps %s", (path) => {
    expect(safePath(path)).toBe(path)
  })

  it.each([
    null, "", "candidatures", "https://evil.example", "//evil.example", "/\\evil.example", "/\t/evil.example",
    "javascript:alert(1)", "/login?redirectTo=/x", "/register",
  ])("replaces %j", (value) => {
    expect(safePath(value)).toBe(HOME_PATH)
  })
})

describe("loginUrl", () => {
  it("says why, and where to come back", () => {
    expect(loginUrl("expiree", "/candidatures?page=2")).toBe("/login?session=expiree&redirectTo=%2Fcandidatures%3Fpage%3D2")
    expect(loginUrl("requise")).toBe("/login?session=requise")
  })
})

describe("a 401 from the API", () => {
  const assign = vi.fn()

  /** The first call fails with a 401, the second is the check of the session. */
  function answer(session: unknown) {
    vi.stubGlobal("fetch", vi.fn(async (url: string) =>
      String(url).endsWith("/get-session")
        ? new Response(JSON.stringify(session), { status: 200 })
        : new Response(JSON.stringify({ error: { code: "UNAUTHORIZED", message: "x" } }), { status: 401 }),
    ))
  }

  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubGlobal("localStorage", { removeItem: vi.fn() })
    vi.stubGlobal("location", { assign, pathname: "/candidatures", search: "?page=2" })
  })
  afterEach(() => vi.unstubAllGlobals())

  it("goes to the login page when the session is over", async () => {
    answer(null)
    await expect(api.get("/api/me")).rejects.toBeInstanceOf(ApiRequestError)
    expect(assign).toHaveBeenCalledWith("/login?session=expiree&redirectTo=%2Fcandidatures%3Fpage%3D2")
  })

  it("stays when the session is alive: the login page would only send back here", async () => {
    answer({ user: { id: "u" } })
    await expect(api.get("/api/me")).rejects.toBeInstanceOf(ApiRequestError)
    expect(assign).not.toHaveBeenCalled()
  })

  it("asks once for several calls refused together", async () => {
    answer(null)
    await Promise.allSettled([api.get("/a"), api.get("/b"), api.get("/c")])
    expect(assign).toHaveBeenCalledTimes(1)
  })
})

describe("the routes of the app", () => {
  it("answer 401, not 500, once the session is over", async () => {
    expect(sessionExpiredResponse(new ApiRequestError(401, "TOKEN_EXPIRED", "x"))?.status).toBe(401)
    expect(sessionExpiredResponse(new ApiRequestError(404, "NOT_FOUND", "x"))).toBeNull()
    expect(sessionExpiredResponse(new Error("x"))).toBeNull()
    await expect(headersStructureFromSession(null)).rejects.toMatchObject({ status: 401 })
  })
})
