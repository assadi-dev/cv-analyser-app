import { cn } from "@/lib/utils"

/** The look of MeterBar, without its transition. */
export function FilmBar({ ratio, className }: { ratio: number; className?: string }) {
  return (
    <span className={cn("block h-2 w-full overflow-hidden rounded-full bg-muted", className)}>
      <span className="block h-full rounded-full bg-primary" style={{ width: `${ratio * 100}%` }} />
    </span>
  )
}
