import type { CSSProperties, ReactNode } from "react"
import { cn } from "@/lib/utils"

interface ExampleScoreProps {
  children: ReactNode
  className?: string
  style?: CSSProperties
  signStyle?: CSSProperties
  anchor?: string
}

/** Sized by its font: the sign follows. */
export function ExampleScore({ children, className, style, signStyle, anchor }: ExampleScoreProps) {
  return (
    <b
      data-anchor={anchor}
      className={cn("shrink-0 font-heading text-6xl leading-none font-bold whitespace-nowrap tabular-nums", className)}
      style={style}
    >
      {children}<span className="text-[0.6em]" style={signStyle}>&nbsp;%</span>
    </b>
  )
}
