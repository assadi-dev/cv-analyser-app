"use client"

import { use, type ReactNode } from "react"
import { motion, useIsPresent } from "motion/react"
import { DURATION, EASE } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { RowsPlacesContext } from "./MovingRows"

const TAGS = { tr: motion.tr, li: motion.li }

interface MovingRowProps {
  as: keyof typeof TAGS
  isNew: boolean
  children: ReactNode
  className?: string
}

/** A row that slides to its new place, and fades when it leaves. Inside `MovingRows`. */
export default function MovingRow({ as, isNew, children, className }: MovingRowProps) {
  const isPresent = useIsPresent()
  const places = use(RowsPlacesContext)
  const Tag = TAGS[as]

  return (
    <Tag
      layout="position"
      layoutDependency={places}
      exit={{ opacity: 0 }}
      transition={{ duration: DURATION.short, layout: { duration: DURATION.medium, ease: EASE.smooth } }}
      inert={!isPresent}
      data-leaving={isPresent ? undefined : ""}
      className={cn(isNew && "animate-ajoute", className)}
    >
      {children}
    </Tag>
  )
}
