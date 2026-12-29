import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"

interface FilmPanelProps {
  icon: LucideIcon
  title: string
  aside?: ReactNode
  /** Placed inside the drawing area, which takes what the title leaves. */
  children: ReactNode
}

/** A card of the dashboard, in small. */
export function FilmPanel({ icon: Icon, title, aside, children }: FilmPanelProps) {
  return (
    <div className="flex min-w-0 flex-col gap-2 rounded-xl border p-3">
      <div className="flex h-6 items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 font-heading font-bold whitespace-nowrap">
          <Icon className="size-4.5 shrink-0 text-primary @min-[30rem]:@max-[35rem]:hidden" />
          {title}
        </p>
        {aside}
      </div>
      <div className="relative min-h-0 flex-1">{children}</div>
    </div>
  )
}
