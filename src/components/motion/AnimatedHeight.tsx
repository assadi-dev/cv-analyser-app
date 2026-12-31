"use client"

import { useRef, type ReactNode } from "react"
import { motion, useReducedMotionConfig } from "motion/react"
import { useElementSize } from "@/hooks/useElementSize"
import { DURATION, EASE } from "@/lib/motion"
import { cn } from "@/lib/utils"

interface AnimatedHeightProps {
  children: ReactNode
  /** Lets the content show outside while the height catches up: a card that flies to another column. */
  isOpen?: boolean
}

/**
 * Follows the height of its content, so that what is under it, and the card
 * around it, move there instead of jumping. The margin and the padding leave
 * room for the focus ring, which the clipping would otherwise cut.
 */
export default function AnimatedHeight({ children, isOpen = false }: AnimatedHeightProps) {
  const contentRef = useRef<HTMLDivElement>(null)
  const size = useElementSize(contentRef)
  // A change of height is not a movement that MotionConfig turns off by itself.
  const isStill = useReducedMotionConfig()

  return (
    <motion.div
      initial={false}
      animate={{ height: size?.height || "auto" }}
      transition={{ duration: isStill ? 0 : DURATION.medium, ease: EASE.smooth }}
      className={cn("-my-2", !isOpen && "overflow-y-clip")}
    >
      <div ref={contentRef} className="py-2">{children}</div>
    </motion.div>
  )
}
