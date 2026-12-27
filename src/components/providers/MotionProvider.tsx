"use client"

import { MotionConfig } from "motion/react"

/**
 * Applies the system's reduced-motion setting to every motion/react
 * animation: movement is dropped, fades stay. The CSS side lives in
 * globals.css.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}
