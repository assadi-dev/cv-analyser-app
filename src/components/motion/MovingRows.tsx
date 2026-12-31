"use client"

import { createContext, useState, type ReactNode } from "react"
import { AnimatePresence } from "motion/react"

/** Changes whenever the rows have to take a new place. */
export const RowsPlacesContext = createContext("")

interface MovingRowsProps {
  /** The rows in their order, as one text. */
  order: string
  children: ReactNode
}

/** The rows of a list, each a `MovingRow`. None of them moves on the first render. */
export default function MovingRows({ order, children }: MovingRowsProps) {
  // A row that leaves keeps its place until it has faded: only then do the others close the gap.
  const [departures, setDepartures] = useState(0)

  return (
    <RowsPlacesContext value={`${departures}:${order}`}>
      <AnimatePresence initial={false} onExitComplete={() => setDepartures((count) => count + 1)}>
        {children}
      </AnimatePresence>
    </RowsPlacesContext>
  )
}
