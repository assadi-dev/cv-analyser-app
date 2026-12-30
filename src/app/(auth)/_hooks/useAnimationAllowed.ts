import { useSyncExternalStore } from "react"

/** Wide enough for the example to be there, and nobody asked for less motion. */
const QUERY = "(min-width: 64rem) and (prefers-reduced-motion: no-preference)"

function subscribe(onChange: () => void) {
  const query = window.matchMedia?.(QUERY)
  query?.addEventListener("change", onChange)
  return () => query?.removeEventListener("change", onChange)
}

/** False on the server and until the page is ready: the form comes first. */
export function useAnimationAllowed(): boolean {
  return useSyncExternalStore(subscribe, () => window.matchMedia?.(QUERY).matches ?? false, () => false)
}
