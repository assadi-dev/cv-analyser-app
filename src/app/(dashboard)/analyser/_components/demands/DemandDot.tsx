import { Check, Minus } from "lucide-react"
import { cn } from "@/lib/utils"
import type { DemandState } from "../../_types"

const DOT = "flex size-5 shrink-0 items-center justify-center rounded-full"

/** Filled: in the CV. Dashed: to add. Grey: left aside. */
export function DemandDot({ state }: { state: DemandState }) {
  if (state === "todo") {
    return <span aria-hidden="true" className={cn(DOT, "border-2 border-dashed border-warning-text/60 bg-warning-light")} />
  }
  if (state === "skipped") {
    return (
      <span aria-hidden="true" className={cn(DOT, "bg-muted text-muted-foreground")}>
        <Minus className="size-3" strokeWidth={3} />
      </span>
    )
  }
  return (
    <span aria-hidden="true" className={cn(DOT, "bg-primary text-primary-foreground")}>
      <Check className="size-3" strokeWidth={3.5} />
    </span>
  )
}
