import { EllipsisVertical } from "lucide-react"
import { DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

/** The three dots that open the actions of a row. Flat: it is not the thing to do. */
export function MenuDots({ label, className }: { label: string; className?: string }) {
  return (
    <DropdownMenuTrigger
      aria-label={label}
      className={cn(
        "flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-[11px] text-muted-foreground transition-colors hover:bg-muted hover:text-accent-foreground data-popup-open:bg-muted data-popup-open:text-accent-foreground doigt:size-11",
        className
      )}
    >
      <EllipsisVertical className="size-5" aria-hidden="true" />
    </DropdownMenuTrigger>
  )
}
