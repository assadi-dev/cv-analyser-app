"use client"

import { createContext, useMemo, useState, type ReactNode } from "react"

interface ModalExit {
  isLeaving: boolean
  onLeft: () => void
}

/** Read by `Modal`: null outside a `ModalPresence`. */
export const ModalExitContext = createContext<ModalExit | null>(null)

/** Keeps a modal that is no longer rendered just long enough for it to close. Opened again, it starts afresh. */
export default function ModalPresence({ children }: { children: ReactNode }) {
  const isShown = Boolean(children)
  const [kept, setKept] = useState({ isShown, element: children, visit: 0 })
  if (isShown && (!kept.isShown || kept.element !== children)) {
    setKept({ isShown, element: children, visit: kept.isShown ? kept.visit : kept.visit + 1 })
  } else if (!isShown && kept.isShown) {
    setKept({ ...kept, isShown })
  }

  const exit = useMemo(
    () => ({ isLeaving: !isShown, onLeft: () => setKept((last) => (last.isShown ? last : { ...last, element: null })) }),
    [isShown],
  )

  return (
    <ModalExitContext key={kept.visit} value={exit}>
      {isShown ? children : kept.element}
    </ModalExitContext>
  )
}
