import { Check, Circle, X } from "lucide-react"
import { RingSpinner } from "@/components/loading-ui/ring-spinner"
import { cn } from "@/lib/utils"
import type { AnalyseStep } from "@/types"
import { stepStates, type StepState } from "../../_lib/analyse-steps"

const DISC = "flex size-6 shrink-0 items-center justify-center rounded-full"

const MARKS = {
  done: <span className={cn(DISC, "bg-primary text-primary-foreground")}><Check className="size-3.5" strokeWidth={3} /></span>,
  current: <RingSpinner className="size-6 shrink-0 text-primary" />,
  stopped: <span className={cn(DISC, "border-2 border-warning-text/60 bg-warning-light text-warning-text")}><X className="size-3.5" strokeWidth={3} /></span>,
  upcoming: <Circle className="size-6 shrink-0 text-input" />,
} satisfies Record<StepState, unknown>

const READ_OUT: Record<StepState, string> = {
  done: ", terminé",
  current: ", en cours",
  stopped: ", arrêtée ici",
  upcoming: ", pas commencée",
}

interface StepListProps {
  /** The step under way, or the one it stopped at. */
  step: AnalyseStep
  isStopped?: boolean
}

export function StepList({ step, isStopped = false }: StepListProps) {
  return (
    <ol className="flex flex-col gap-1">
      {stepStates(step, isStopped).map(({ id, label, state }) => (
        <li
          key={id}
          aria-current={state === "current" ? "step" : undefined}
          className={cn("flex items-center gap-2.5 py-2.5 text-base", state === "upcoming" && "text-muted-foreground")}
        >
          <span aria-hidden="true">{MARKS[state]}</span>
          <span>
            {label}
            <span className="sr-only">{READ_OUT[state]}</span>
          </span>
        </li>
      ))}
    </ol>
  )
}
