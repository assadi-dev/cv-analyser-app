import type { ReactNode } from "react"
import { Card } from "@/components/ui/Card"

interface SettingsCardProps {
  title: string
  description?: string
  /** The buttons of the card, on the right. */
  footer?: ReactNode
  children: ReactNode
}

export function SettingsCard({ title, description, footer, children }: SettingsCardProps) {
  return (
    <Card className="flex flex-col gap-4 overflow-hidden">
      <div className="flex flex-col gap-1">
        <h2 className="text-2xl leading-snug font-bold">{title}</h2>
        {description && <p className="text-pretty text-muted-foreground">{description}</p>}
      </div>
      {children}
      {footer && (
        <div className="-mx-5 -mb-5 flex flex-wrap items-center justify-end gap-3 border-t bg-muted/50 px-5 pt-4 pb-5">{footer}</div>
      )}
    </Card>
  )
}
