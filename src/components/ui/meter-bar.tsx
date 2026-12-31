import { cn } from "@/lib/utils"

interface MeterBarProps {
  /** From 0 to 1. */
  ratio: number
  className?: string
}

/** A share, drawn. The figure is written beside it: nothing to read out here. */
export function MeterBar({ ratio, className }: MeterBarProps) {
  const width = Math.min(1, Math.max(0, ratio)) * 100
  return (
    <span aria-hidden="true" className={cn("block h-2 w-full overflow-hidden rounded-full bg-muted", className)}>
      <span
        className="block h-full origin-left animate-pousse-x rounded-full bg-primary transition-[width] duration-ample ease-douce"
        // A small share stays visible, none stays empty.
        style={{ width: `${width}%`, minWidth: width > 0 ? 6 : 0 }}
      />
    </span>
  )
}
