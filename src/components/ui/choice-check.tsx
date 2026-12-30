import { Check } from "lucide-react"
import { cn } from "@/lib/utils"

/** The round check of a choice, filled once chosen. Sits in a Toggle named `group/choice`. */
export function ChoiceCheck({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-dashed border-contour text-transparent",
        "group-data-pressed/choice:border-solid group-data-pressed/choice:border-primary group-data-pressed/choice:bg-primary group-data-pressed/choice:text-primary-foreground",
        className,
      )}
    >
      <Check className="size-3.5" strokeWidth={3.5} />
    </span>
  )
}
