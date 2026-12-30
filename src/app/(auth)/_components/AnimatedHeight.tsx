"use client"

import { useRef, type ReactNode } from "react"
import { motion, useReducedMotionConfig } from "motion/react"
import { useElementSize } from "../_hooks/useElementSize"

/**
 * Follows the height of its content, so that what is under it, and the card
 * around it, move there instead of jumping. The margin and the padding leave
 * room for the focus ring, which the clipping would otherwise cut.
 */
export default function AnimatedHeight({ children }: { children: ReactNode }) {
  const contentRef = useRef<HTMLDivElement>(null)
  const size = useElementSize(contentRef)
  // A change of height is not a movement that MotionConfig turns off by itself.
  const isStill = useReducedMotionConfig()

  return (
    <motion.div
      initial={false}
      animate={{ height: size?.height || "auto" }}
      transition={{ duration: isStill ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="-my-2 overflow-y-clip"
    >
      <div ref={contentRef} className="py-2">{children}</div>
    </motion.div>
  )
}
