import { vi } from "vitest"
import type { ApiTokens } from "@/lib/api-session/accounts"

/** What stands around better-auth in these tests: its tables, the API, Google. */

type Handler = (body: Record<string, string>, headers: Headers) => Response | Promise<Response>

export const tables: Record<string, Record<string, unknown>[]> = {
  user: [], session: [], account: [], verification: [],
}

export const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status })
export const refusal = (status: number, code: string, context = {}) =>
  json({ error: { code, message: code, context }, request_id: "r" }, status)

let issued = 0
export function newTokens(expiresIn = 900): ApiTokens {
  issued += 1
  return { access_token: `access-${issued}`, refresh_token: `refresh-${issued}`, expires_in: expiresIn }
}

/** The API, one handler per path. A test replaces the ones it is about. */
export const api: Record<string, Handler> = {}
export const calls: { path: string; body: Record<string, string>; headers: Headers }[] = []
export const callsTo = (path: string) => calls.filter((call) => call.path === path)

export const googleProfile = { sub: "g-1", email: "camille@gmail.com", email_verified: true, name: "Camille Roy" }
const idToken = `e30.${Buffer.from(JSON.stringify(googleProfile)).toString("base64url")}.x`

async function answer(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const url = new URL(input instanceof Request ? input.url : input)
  if (url.host === "oauth2.googleapis.com") {
    return json({ access_token: "google-access", refresh_token: "google-refresh", id_token: idToken, expires_in: 3600 })
  }
  const path = url.pathname.replace("/api/v1", "")
  const body = init?.body ? JSON.parse(String(init.body)) : {}
  const headers = new Headers(init?.headers)
  calls.push({ path, body, headers })
  const handler = api[path]
  if (!handler) throw new Error(`Unexpected call: ${path}`)
  return handler(body, headers)
}

export function resetWorld() {
  for (const name of Object.keys(tables)) tables[name] = []
  for (const path of Object.keys(api)) delete api[path]
  calls.length = 0
  Object.assign(api, {
    "/auth/register": () => json(newTokens(), 201),
    "/auth/login": () => json(newTokens()),
    "/auth/google": () => json(newTokens()),
    "/auth/refresh": () => json(newTokens()),
    "/auth/forgot-password": () => json({ message: "ok" }, 202),
    "/auth/reset-password": () => json({ message: "ok" }),
    "/auth/verify-email": () => json({ message: "ok" }),
    "/auth/logout": () => new Response(null, { status: 204 }),
    "/account/me": () => json({ first_name: "Camille", last_name: "Roy" }),
    "/account/remove": () => json({ message: "ok" }),
    "/account/email": (body) => json({ email: body.email }),
  } satisfies Record<string, Handler>)
  vi.stubGlobal("fetch", vi.fn(answer))
}
