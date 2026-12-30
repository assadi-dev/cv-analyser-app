import type { Route } from "next"

/** Where a login leads when no page was asked for. */
export const HOME_PATH: Route = "/analyser"

/** Why the login page is shown: the session ended, or the page asked for needs one. */
export const LOGIN_REASONS = ["expiree", "requise"] as const
export type LoginReason = (typeof LOGIN_REASONS)[number]

const AUTH_PAGES = ["/login", "/register"]

/**
 * A page of this application, whatever the URL says. The value comes from the
 * address bar: a link to /login could otherwise send the user to another site
 * right after they typed their password.
 */
export function safePath(value: string | null | undefined): Route {
  if (!value || !value.startsWith("/")) return HOME_PATH
  try {
    const origin = "http://app.invalid"
    const url = new URL(value, origin)
    if (url.origin !== origin || AUTH_PAGES.includes(url.pathname)) return HOME_PATH
    return `${url.pathname}${url.search}${url.hash}` as Route
  } catch {
    return HOME_PATH
  }
}

export function loginUrl(reason: LoginReason, from?: string): Route {
  const params = new URLSearchParams({ session: reason })
  const path = safePath(from)
  if (path !== HOME_PATH) params.set("redirectTo", path)
  return `/login?${params}` as Route
}
