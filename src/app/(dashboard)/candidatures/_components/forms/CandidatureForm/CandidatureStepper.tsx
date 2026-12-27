import { Check } from "lucide-react"
import { cn } from "@/lib/utils"
import type { CandidatureMode, CandidatureStep } from "../../../_lib/candidature-steps"

interface CandidatureStepperProps {
  steps: CandidatureStep[]
  currentIndex: number
  mode: CandidatureMode
  onStepClick: (index: number) => void
}

/**
 * Where the user is. Adding: back to any step already done, forward with
 * "Suivant", which checks each one. Editing: any step, in any order.
 */
export function CandidatureStepper({ steps, currentIndex, mode, onStepClick }: CandidatureStepperProps) {
  return (
    <nav aria-label="Étapes" className="shrink-0 border-b px-5 py-4 sm:px-6">
      <ol className="flex items-center gap-1 sm:gap-3">
        {steps.map((step, index) => {
          const isCurrent = index === currentIndex
          const isDone = mode === "create" && index < currentIndex
          const hasLine = index < steps.length - 1

          return (
            <li key={step.id} className={cn("flex items-center gap-1 sm:gap-3", hasLine && "flex-1")}>
              <button
                type="button"
                disabled={mode === "create" && index > currentIndex}
                aria-current={isCurrent ? "step" : undefined}
                aria-label={`Étape ${index + 1}, ${step.label}${step.id === "notes" ? ", facultatif" : ""}${isDone ? ", faite" : ""}`}
                onClick={() => onStepClick(index)}
                className={cn(
                  "zone-tactile relative flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full font-bold text-muted-foreground disabled:cursor-default sm:gap-2 sm:pr-1",
                  isCurrent && "text-foreground",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-7 items-center justify-center rounded-full border-2 border-dashed border-ring/60 bg-card tabular-nums transition-colors sm:size-8",
                    isCurrent && "border-solid border-primary bg-secondary text-secondary-foreground",
                    isDone && "border-solid border-primary bg-primary text-primary-foreground",
                  )}
                >
                  {isDone ? <Check className="size-4" strokeWidth={3.5} /> : index + 1}
                </span>
                <span aria-hidden="true" className={cn("text-sm whitespace-nowrap max-md:hidden", isCurrent && "max-md:inline")}>
                  {step.label}
                </span>
              </button>
              {hasLine && (
                <span aria-hidden="true" className="pointer-events-none h-0.5 min-w-1 flex-1 overflow-hidden rounded-full bg-border">
                  <span className={cn("block h-full origin-left bg-primary transition-transform duration-300", isDone ? "scale-x-100" : "scale-x-0")} />
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
