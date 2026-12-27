"use client"

import { motion } from "motion/react"
import { cn } from "@/lib/utils"

interface PulsatingDotsProps {
  /** Read out in place of the dots. */
  label: string
  className?: string
}

export function PulsatingDots({ label, className }: PulsatingDotsProps) {
  return (
    <span role="status" className={cn("inline-flex items-center justify-center", className)}>
      <span aria-hidden="true" className="inline-flex w-full gap-[16%]">
        {[0, 1, 2].map((dot) => (
          <motion.span
            key={dot}
            className="inline-block aspect-square grow rounded-full bg-current"
            animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1, ease: "easeInOut", repeat: Infinity, delay: dot * 0.3 }}
          />
        ))}
      </span>
      <span className="sr-only">{label}</span>
    </span>
  )
}
