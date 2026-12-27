import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"
import { Card } from "@/components/ui/Card"
import { cn } from "@/lib/utils"

interface DashboardCardProps {
  title: string
  icon?: LucideIcon
  description?: ReactNode
  /** On the right of the title. */
  aside?: ReactNode
  footer?: ReactNode
  children: ReactNode
  className?: string
}

export function DashboardCard({ title, icon: Icon, description, aside, footer, children, className }: DashboardCardProps) {
  return (
    <Card padding="sm" className={cn("flex min-w-0 flex-col gap-4 overflow-hidden text-sm", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <h2 className="flex items-center gap-2 text-lg leading-snug font-bold">
            {Icon && <Icon className="size-5 shrink-0 text-primary" aria-hidden="true" />}
            {title}
          </h2>
          {description && <div className="text-pretty text-muted-foreground">{description}</div>}
        </div>
        {aside}
      </div>
      <div className="flex flex-1 flex-col">{children}</div>
      {footer && (
        <div className="-mx-4 -mb-4 flex flex-wrap items-center gap-x-6 gap-y-1 border-t bg-muted/50 p-4 text-muted-foreground">
          {footer}
        </div>
      )}
    </Card>
  )
}
