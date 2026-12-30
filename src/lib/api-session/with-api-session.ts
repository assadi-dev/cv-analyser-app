import { ApiRequestError } from "@/lib/api"
import { auth } from "@/lib/auth"
import { getAccessToken, isSessionOver } from "./access-token"
import { takeRefreshToken } from "./store"

export interface ApiCallOptions {
  headers: { Authorization: string }
}

const unauthorized = () => new ApiRequestError(401, "UNAUTHORIZED", "Authentication required")

/** The session of the API is over: the web one goes too, and the page leads to the login. */
async function closeWebSession({ id, token }: { id: string; token: string }): Promise<void> {
  // First, so that nothing tries to close the session of the API again.
  await takeRefreshToken(id)
  await (await auth.$context).internalAdapter.deleteSession(token)
}

/** Calls the API as the signed-in user. Throws a 401 for a visitor. */
export async function withApiSession<T>(
  headers: Headers,
  call: (options: ApiCallOptions) => Promise<T>,
): Promise<T> {
  const session = (await auth.api.getSession({ headers }))?.session
  if (!session) throw unauthorized()

  const token = await getAccessToken(session.id)
  if (!token) {
    await closeWebSession(session)
    throw unauthorized()
  }

  try {
    return await call({ headers: { Authorization: `Bearer ${token}` } })
  } catch (error) {
    // Revoked before it expired: an account removed from another device, for example.
    // Not sent again: the body of the request is already read.
    const isRefused = error instanceof ApiRequestError && error.status === 401
    if (isRefused && (await isSessionOver(session.id, token))) await closeWebSession(session)
    throw error
  }
}
