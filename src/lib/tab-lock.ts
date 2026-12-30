import { logError } from "@/lib/logger"

// Left out of a page served without https, other than on localhost.
const locks = () => (typeof navigator !== "undefined" && "locks" in navigator ? navigator.locks : null)

/** Tells the other tabs that this one is at work. The browser lets go by itself when the tab closes or reloads. */
export function holdTabLock(name: string): () => void {
  let release = () => {}
  const held = new Promise<void>((resolve) => {
    release = resolve
  })
  locks()
    ?.request(name, () => held)
    .catch((error: unknown) => logError(error, "holdTabLock"))
  return release
}

/** Calls back once no tab holds this lock. Without the means to know, that is right away. */
export function whenTabLockFree(name: string, callback: () => void): void {
  const free = locks()?.request(name, callback) ?? Promise.resolve().then(callback)
  free.catch((error: unknown) => logError(error, "whenTabLockFree"))
}
