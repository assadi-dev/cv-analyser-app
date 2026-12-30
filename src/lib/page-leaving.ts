/** How long a page takes to go away, at most. */
const LEAVING = 10_000

/**
 * A browser cuts the requests under way before the page is gone, which then
 * sees them fail. `ifStaying` puts off what such a failure would do: the page
 * goes first, unless it was only a download or a link to another application.
 */
export function watchPageLeaving() {
  let leftAt = -Infinity
  const mark = () => {
    leftAt = Date.now()
  }
  window.addEventListener("beforeunload", mark)

  return {
    ifStaying: (callback: () => void) => {
      const rest = leftAt + LEAVING - Date.now()
      if (rest > 0) setTimeout(callback, rest)
      else callback()
    },
    end: () => window.removeEventListener("beforeunload", mark),
  }
}
