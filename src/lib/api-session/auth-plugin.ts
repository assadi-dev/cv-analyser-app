import type { BetterAuthPlugin, GenericEndpointContext, User, ValidateUserInfoSource } from "better-auth"
import { APIError, createAuthEndpoint, formCsrfMiddleware, getIP, sessionMiddleware } from "better-auth/api"
import { setSessionCookie } from "better-auth/cookies"
import { z } from "zod"
import {
  changeAccountEmail,
  closeApiSession,
  loginAccount,
  loginWithGoogle,
  readAccount,
  registerAccount,
  removeAccount,
  requestPasswordReset,
  resetPassword,
  verifyEmail,
  type ApiTokens,
} from "./accounts"
import { getAccessToken } from "./access-token"
import { isGoogleNotLinked, toAuthError } from "./auth-errors"
import { forgetUserTokens, saveTokens, takeRefreshToken } from "./store"

/**
 * better-auth keeps the session of the browser; the API decides who the user is
 * (decision-18). Every way in asks the API first. The tokens it gives wait here,
 * under the request, until the web session exists.
 */
const opened = new WeakMap<object, ApiTokens>()

const visitorAddress = (ctx: GenericEndpointContext) =>
  ctx.headers ? getIP(ctx.headers, ctx.context.options) : null

/** Best effort: the browser is signed out even if the API does not answer. */
async function closeQuietly(refreshToken: string): Promise<void> {
  try {
    await closeApiSession(refreshToken)
  } catch (error) {
    console.error("[auth] the session of the API stays open until it expires", error)
  }
}

// ── Google ──────────────────────────────────────────────────────────────────

/** Where the ID token travels in Google's profile, for `admitIdentity`. Never stored. */
export const GOOGLE_PROOF = "idToken"

/**
 * better-auth's gate, called before it creates, links or signs in anyone. With
 * a password, the API has already been asked.
 */
export async function admitIdentity(
  { source }: { source: ValidateUserInfoSource },
  ctx: GenericEndpointContext,
): Promise<{ error: string } | undefined> {
  if (source.method !== "oauth") return
  const proof = source.oauth?.profile?.[GOOGLE_PROOF]
  if (source.oauth?.providerId !== "google" || typeof proof !== "string") return { error: "unknown_identity" }
  try {
    opened.set(ctx, await loginWithGoogle(proof, visitorAddress(ctx)))
  } catch (error) {
    if (isGoogleNotLinked(error)) return { error: "account_not_linked" }
    console.error("[auth] the API did not accept the Google sign-in", error)
    return { error: "google_refused" }
  }
}

// ── E-mail and password ─────────────────────────────────────────────────────

/** The user as better-auth knows them: a name and an address, for the pages. */
async function findOrCreateUser(
  ctx: GenericEndpointContext,
  email: string,
  readName: () => Promise<string>,
): Promise<User> {
  const { internalAdapter } = ctx.context
  const known = await internalAdapter.findUserByEmail(email, { includeAccounts: true })
  const user =
    known?.user ??
    (await internalAdapter.createUser(
      { email, name: await readName(), emailVerified: false },
      { method: "email-password" },
    ))
  if (!known?.accounts.some(({ providerId }) => providerId === "credential")) {
    // Tells the settings page that this user has a password. The API holds it.
    await internalAdapter.createAccount({ userId: user.id, providerId: "credential", accountId: user.id })
  }
  return user
}

async function openWebSession(
  ctx: GenericEndpointContext,
  tokens: ApiTokens,
  { email, readName, rememberMe }: { email: string; readName: () => Promise<string>; rememberMe: boolean },
) {
  try {
    const user = await findOrCreateUser(ctx, email, readName)
    opened.set(ctx, tokens)
    const session = await ctx.context.internalAdapter.createSession(user.id, !rememberMe)
    await setSessionCookie(ctx, { session, user }, !rememberMe)
  } catch (error) {
    await closeQuietly(tokens.refresh_token)
    throw error
  }
  return ctx.json({ success: true })
}

const signUpBody = z.object({
  email: z.string(),
  password: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  professionalTitle: z.string().optional(),
})

const signInBody = z.object({ email: z.string(), password: z.string(), rememberMe: z.boolean() })

// ── A new address ───────────────────────────────────────────────────────────

/**
 * Once the API has replaced the address: the user here follows, or signing in
 * with it would create a second one. The API has signed the other devices out.
 */
async function followNewAddress(
  ctx: GenericEndpointContext,
  current: { session: { token: string }; user: User },
  email: string,
) {
  const { internalAdapter } = ctx.context
  const stale = await internalAdapter.findUserByEmail(email)
  // The API says the address was free: a user that still has it here is a leftover.
  // Not deleted: that would ask the API to erase the account of this request.
  if (stale && stale.user.id !== current.user.id) {
    await internalAdapter.updateUser(stale.user.id, { email: `${stale.user.id}@stale.invalid` })
  }
  const user = await internalAdapter.updateUser(current.user.id, { email, emailVerified: false })
  const sessions = await internalAdapter.listSessions(current.user.id)
  for (const { token } of sessions) {
    if (token !== current.session.token) await internalAdapter.deleteSession(token)
  }
  await setSessionCookie(ctx, { session: current.session as never, user })
}

const endpoints = {
  emailChangeApi: createAuthEndpoint(
    "/email-change/api",
    {
      method: "POST",
      body: z.object({ email: z.string(), password: z.string() }),
      use: [formCsrfMiddleware, sessionMiddleware],
      requireHeaders: true,
    },
    async (ctx) => {
      const current = ctx.context.session
      const accessToken = await getAccessToken(current.session.id)
      if (!accessToken) {
        throw new APIError("UNAUTHORIZED", { code: "SESSION_OVER", message: "The session is over" })
      }
      const { email } = await changeAccountEmail(ctx.body, accessToken).catch(toAuthError)
      await followNewAddress(ctx, current, email)
      return ctx.json({ email })
    },
  ),
  signUpApi: createAuthEndpoint(
    "/sign-up/api",
    { method: "POST", body: signUpBody, use: [formCsrfMiddleware], requireHeaders: true },
    async (ctx) => {
      const { email, password, firstName, lastName, professionalTitle } = ctx.body
      const tokens = await registerAccount(
        { email, password, first_name: firstName, last_name: lastName, professional_title: professionalTitle || undefined },
        visitorAddress(ctx),
      ).catch(toAuthError)
      return openWebSession(ctx, tokens, {
        email,
        readName: async () => `${firstName} ${lastName}`,
        rememberMe: true,
      })
    },
  ),
  signInApi: createAuthEndpoint(
    "/sign-in/api",
    { method: "POST", body: signInBody, use: [formCsrfMiddleware], requireHeaders: true },
    async (ctx) => {
      const { email, password, rememberMe } = ctx.body
      const tokens = await loginAccount({ email, password }, visitorAddress(ctx)).catch(toAuthError)
      return openWebSession(ctx, tokens, {
        email,
        // Unknown here when the account was created in the mobile app.
        readName: async () => {
          const { first_name, last_name } = await readAccount(tokens.access_token)
          return [first_name, last_name].filter(Boolean).join(" ")
        },
        rememberMe,
      })
    },
  ),
  forgotPasswordApi: createAuthEndpoint(
    "/forgot-password/api",
    { method: "POST", body: z.object({ email: z.string() }), use: [formCsrfMiddleware], requireHeaders: true },
    async (ctx) => {
      await requestPasswordReset(ctx.body.email, visitorAddress(ctx)).catch(toAuthError)
      return ctx.json({ success: true })
    },
  ),
  resetPasswordApi: createAuthEndpoint(
    "/reset-password/api",
    {
      method: "POST",
      body: z.object({ token: z.string(), password: z.string() }),
      use: [formCsrfMiddleware],
      requireHeaders: true,
    },
    async (ctx) => {
      await resetPassword(ctx.body.token, ctx.body.password, visitorAddress(ctx)).catch(toAuthError)
      return ctx.json({ success: true })
    },
  ),
  verifyEmailApi: createAuthEndpoint(
    "/verify-email/api",
    { method: "POST", body: z.object({ token: z.string() }), use: [formCsrfMiddleware], requireHeaders: true },
    async (ctx) => {
      await verifyEmail(ctx.body.token, visitorAddress(ctx)).catch(toAuthError)
      return ctx.json({ success: true })
    },
  ),
}

// ── What follows the web session and the account ────────────────────────────

/** Google's own tokens serve once, to sign in. better-auth would keep them in clear. */
const withoutTokens = async () => ({ data: { accessToken: null, refreshToken: null, idToken: null } })

const databaseHooks = {
  account: { create: { before: withoutTokens }, update: { before: withoutTokens } },
  session: {
    create: {
      after: async (session: { id: string }, ctx: GenericEndpointContext | null) => {
        const tokens = ctx && opened.get(ctx)
        if (tokens) await saveTokens(session.id, tokens)
      },
    },
    delete: {
      before: async (session: { id: string }) => {
        const refreshToken = await takeRefreshToken(session.id)
        if (refreshToken) await closeQuietly(refreshToken)
      },
    },
  },
  user: {
    delete: {
      /**
       * Everything the user created is in the API. It goes first: if that fails,
       * the account stays whole and the user can try again. The other order would
       * leave data that nobody can reach or remove anymore.
       */
      before: async (user: { id: string }, ctx: GenericEndpointContext | null) => {
        const session = ctx?.context.session?.session
        const token = session && (await getAccessToken(session.id).catch(() => undefined))
        if (token === undefined) {
          throw new APIError("BAD_GATEWAY", {
            message: "Impossible de joindre le serveur pour supprimer vos données.",
          })
        }
        if (token === null) {
          throw new APIError("UNAUTHORIZED", { message: "Votre session a expiré. Reconnectez-vous, puis réessayez." })
        }
        try {
          await removeAccount(token)
        } catch (error) {
          console.error("[auth] the API could not remove the account", error)
          throw new APIError("BAD_GATEWAY", {
            message: "La suppression de vos données a échoué. Votre compte n'a pas été supprimé.",
          })
        }
        // They went away with the account: nothing is left to sign out.
        await forgetUserTokens(user.id)
      },
    },
  },
}

export const apiAccounts = () =>
  ({
    id: "api-accounts",
    init: () => ({ options: { databaseHooks } }),
    endpoints,
  }) satisfies BetterAuthPlugin
