import type { CSSProperties } from "react"
import { Check } from "lucide-react"
import { cn } from "@/lib/utils"

interface DemandPillProps {
  label: string
  covered: boolean
  className?: string
  style?: CSSProperties
  anchor?: string
}

/** In `em`: a smaller font gives the same pill, smaller, as the analysis shows it. */
export function DemandPill({ label, covered, className, style, anchor }: DemandPillProps) {
  return (
    <span
      data-anchor={anchor}
      className={cn(
        "flex h-[2.4em] items-center gap-[0.533em] rounded-full pr-[0.933em] pl-[0.533em] text-[15px] font-bold whitespace-nowrap",
        covered ? "bg-secondary text-secondary-foreground" : "bg-warning-light text-warning-text",
        className,
      )}
      style={style}
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex size-[1.333em] items-center justify-center rounded-full",
          covered ? "bg-primary text-primary-foreground" : "border-2 border-dashed border-warning-text/60",
        )}
      >
        {covered && <Check className="size-[0.8em]" strokeWidth={3.5} />}
      </span>
      {label}
      <span className="sr-only">{covered ? ", dans le CV" : ", à ajouter"}</span>
    </span>
  )
}
