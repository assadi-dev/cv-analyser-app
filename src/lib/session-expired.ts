import { loginUrl } from "@/lib/login-url"

let checking: Promise<void> | null = null

async function check(): Promise<void> {
  try {
    const response = await fetch("/api/auth/get-session")
    if (!response.ok || (await response.json()) !== null) return
    window.location.assign(loginUrl("expiree", window.location.pathname + window.location.search))
  } catch {
    // Offline or server down: that is not an expired session.
  }
}

/**
 * To call after a 401. Goes to the login page, which says why, only when the
 * session is really gone: a 401 can also come from a failing API, and the login
 * page would send a signed-in user straight back here, endlessly.
 */
export function leaveIfSessionExpired(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve()
  checking ??= check().finally(() => {
    checking = null
  })
  return checking
}
