import { apiExternal } from "@/lib/api"

/** The accounts of the API, called from this server only. */

/** A session of the API. The refresh token works once. */
export interface ApiTokens {
  access_token: string
  /** In seconds. */
  expires_in: number
  refresh_token: string
}

export interface NewAccount {
  email: string
  password: string
  first_name: string
  last_name: string
  professional_title?: string
}

const TIMEOUT_MS = 10_000

const options = (headers: Record<string, string> = {}) => ({ headers, signal: AbortSignal.timeout(TIMEOUT_MS) })

/**
 * The API counts the attempts of each address, and all of them come from this
 * server. It believes the address given here because of the shared key.
 */
function onBehalfOf(address: string | null): Record<string, string> {
  const key = process.env.WEB_SERVER_KEY
  return key && address ? { "X-Web-Key": key, "X-Visitor-Address": address } : {}
}

export const registerAccount = (account: NewAccount, address: string | null) =>
  apiExternal.post<ApiTokens>("/api/v1/auth/register", account, options(onBehalfOf(address)))

export const loginAccount = (credentials: { email: string; password: string }, address: string | null) =>
  apiExternal.post<ApiTokens>("/api/v1/auth/login", credentials, options(onBehalfOf(address)))

/** `idToken` is what Google gives to prove who the person is. */
export const loginWithGoogle = (idToken: string, address: string | null) =>
  apiExternal.post<ApiTokens>("/api/v1/auth/google", { id_token: idToken }, options(onBehalfOf(address)))

/** Answers before it looks for the account, and never says whether there is one. */
export const requestPasswordReset = (email: string, address: string | null) =>
  apiExternal.post<void>("/api/v1/auth/forgot-password", { email }, options(onBehalfOf(address)))

/** `token` comes from the link of the e-mail. */
export const resetPassword = (token: string, password: string, address: string | null) =>
  apiExternal.post<void>("/api/v1/auth/reset-password", { token, password }, options(onBehalfOf(address)))

/** `token` comes from the link of the e-mail. */
export const verifyEmail = (token: string, address: string | null) =>
  apiExternal.post<void>("/api/v1/auth/verify-email", { token }, options(onBehalfOf(address)))

export const refreshTokens = (refreshToken: string) =>
  apiExternal.post<ApiTokens>("/api/v1/auth/refresh", { refresh_token: refreshToken }, options())

export const closeApiSession = (refreshToken: string) =>
  apiExternal.post<void>("/api/v1/auth/logout", { refresh_token: refreshToken }, options())

/** Takes effect at once: the address is what signs in. */
export const changeAccountEmail = (change: { email: string; password: string }, accessToken: string) =>
  apiExternal.post<{ email: string }>(
    "/api/v1/account/email",
    change,
    options({ Authorization: `Bearer ${accessToken}` }),
  )

export const readAccount = (accessToken: string) =>
  apiExternal.get<{ first_name: string | null; last_name: string | null }>(
    "/api/v1/account/me",
    options({ Authorization: `Bearer ${accessToken}` }),
  )

/**
 * Erases everything the API holds for this user: profile, preferences, CVs
 * (files included), analyses, conversations, candidatures and contacts.
 */
export const removeAccount = (accessToken: string) =>
  apiExternal.post<void>(
    "/api/v1/account/remove",
    { confirm: true },
    options({ Authorization: `Bearer ${accessToken}` }),
  )
