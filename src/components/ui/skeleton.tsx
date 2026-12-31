import { cn } from "@/lib/utils"

/**
 * Holds the place of something loading. Shown after 200ms only: a fast answer
 * must not flash. `--secondary`, since `--muted` cannot be seen on a white card.
 */
export function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn("rounded-md bg-secondary duration-moyen fill-mode-backwards delay-200 animate-in fade-in-0", className)}
      {...props}
    />
  )
}
