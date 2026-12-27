import { Check } from "lucide-react"
import { MeterBar } from "@/components/ui/meter-bar"
import { MAX_CHECKS, type GoalProgress } from "@/lib/goal/goal-progress"
import { cn } from "@/lib/utils"

/** One circle per application to send, filled as they go; a bar when there are too many. */
export function GoalChecks({ done, target, ratio }: Pick<GoalProgress, "done" | "target" | "ratio">) {
  if (target > MAX_CHECKS) return <MeterBar ratio={ratio} className="h-3 bg-card" />

  // More sent than planned: the extra ones show too.
  const circles = Math.max(target, Math.min(done, MAX_CHECKS))
  return (
    <div aria-hidden="true" className="flex flex-wrap gap-2.5">
      {Array.from({ length: circles }, (_, index) => (
        <span
          key={index}
          className={cn(
            "flex size-11 items-center justify-center rounded-full border-2 border-dashed border-ring/60 bg-card text-transparent transition-colors",
            index < done && "border-solid border-primary bg-primary text-primary-foreground",
          )}
        >
          <Check className="size-5" strokeWidth={3} />
        </span>
      ))}
    </div>
  )
}
