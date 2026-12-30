import { Check } from "lucide-react"
import { MeterBar } from "@/components/ui/meter-bar"
import { MAX_CHECKS, type GoalProgress } from "@/lib/goal/goal-progress"
import { cn } from "@/lib/utils"

interface GoalChecksProps extends Pick<GoalProgress, "done" | "target" | "ratio"> {
  /** Next to a line of text, not as the subject of a card. */
  small?: boolean
}

/** One circle per application to send, filled as they go; a bar when there are too many. */
export function GoalChecks({ done, target, ratio, small = false }: GoalChecksProps) {
  if (target > MAX_CHECKS) return <MeterBar ratio={ratio} className={cn("h-3 bg-card", small && "w-40")} />

  // More sent than planned: the extra ones show too.
  const circles = Math.max(target, Math.min(done, MAX_CHECKS))
  return (
    <div aria-hidden="true" className={cn("flex flex-wrap", small ? "gap-1.5" : "gap-2.5")}>
      {Array.from({ length: circles }, (_, index) => (
        <span
          key={index}
          className={cn(
            "flex items-center justify-center rounded-full border-2 border-dashed border-ring/60 bg-card text-transparent transition-colors",
            small ? "size-7" : "size-11",
            index < done && "border-solid border-primary bg-primary text-primary-foreground",
          )}
        >
          <Check className={small ? "size-3.5" : "size-5"} strokeWidth={small ? 3.5 : 3} />
        </span>
      ))}
    </div>
  )
}
