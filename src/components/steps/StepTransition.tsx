"use client"

import type { ReactNode } from "react"
import { AnimatePresence, motion, type Variants } from "motion/react"
import { DURATION, EASE } from "@/lib/motion"
import { cn } from "@/lib/utils"

const DISTANCE = 32

// The new step comes from the side the user is heading to, the old one leaves by the other.
const variants: Variants = {
  enter: (direction: number) => ({ x: direction * DISTANCE, opacity: 0 }),
  center: { x: 0, opacity: 1, transition: { duration: DURATION.medium, ease: EASE.smooth } },
  exit: (direction: number) => ({ x: -direction * DISTANCE, opacity: 0, transition: { duration: DURATION.short, ease: "easeIn" } }),
}

interface StepTransitionProps {
  stepKey: string
  direction: number
  children: ReactNode
  className?: string
}

/** Slides from one step to the next. */
export function StepTransition({ stepKey, direction, children, className }: StepTransitionProps) {
  return (
    <AnimatePresence mode="wait" custom={direction} initial={false}>
      <motion.div
        key={stepKey}
        custom={direction}
        variants={variants}
        initial="enter"
        animate="center"
        exit="exit"
        className={cn("flex flex-col gap-5 p-5 sm:px-6", className)}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  )
}
