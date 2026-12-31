"use client"

import { useState, type ReactNode } from "react"
import { cn } from "@/lib/utils"

interface ViewSwitchProps {
  /** Which view is shown. */
  view: string
  children: ReactNode
  className?: string
}

/** One view takes the place of another. The first one comes with the page: it has no movement of its own. */
export default function ViewSwitch({ view, children, className }: ViewSwitchProps) {
  const [first, setFirst] = useState<string | null>(view)
  if (first !== null && first !== view) setFirst(null)

  return (
    <div key={view} className={cn(first === null && "animate-parait", className)}>
      {children}
    </div>
  )
}
