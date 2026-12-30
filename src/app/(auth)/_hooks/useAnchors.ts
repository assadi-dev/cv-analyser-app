import { useLayoutEffect, useState, type RefObject } from "react"
import { measureAnchors, type Anchors } from "../_lib/anchors"

/** The places of the anchors inside an element, measured again when it changes size. Null until the first time. */
export function useAnchors(rootRef: RefObject<HTMLElement | null>): Anchors | null {
  const [anchors, setAnchors] = useState<Anchors | null>(null)

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const measure = () => setAnchors(measureAnchors(root))
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(root)
    // A font that arrives late changes the widths, not the size of the card.
    document.fonts?.addEventListener("loadingdone", measure)
    return () => {
      observer.disconnect()
      document.fonts?.removeEventListener("loadingdone", measure)
    }
  }, [rootRef])

  return anchors
}
