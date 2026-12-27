"use client"

import { motion } from "motion/react"

interface WarmBackgroundProps {
  /** How far the user is, from 0 (nothing done) to 1 (all done). */
  level: number
}

/** The warm light that rises behind the page as the user makes progress. */
export function WarmBackground({ level }: WarmBackgroundProps) {
  const bounded = Math.min(1, Math.max(0, level))
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <motion.div
        className="h-full bg-(image:--fond-chaud)"
        initial={false}
        animate={{ y: `${100 - 70 * bounded}%` }}
        transition={{ duration: 1.2, ease: [0.3, 0.8, 0.3, 1] }}
      />
    </div>
  )
}
