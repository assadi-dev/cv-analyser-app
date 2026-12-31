import type { ReactNode } from "react"

interface PageHeaderProps {
  title: string
  description?: string
  /** The page's main action, on the right. */
  children?: ReactNode
}

export function PageHeader({ title, description, children }: PageHeaderProps) {
  return (
    <div className="arrive flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <div className="flex min-w-0 flex-col gap-1">
        <h1 className="text-3xl leading-tight font-bold text-foreground md:text-4xl">{title}</h1>
        {description && <p className="text-pretty text-muted-foreground">{description}</p>}
      </div>
      {children}
    </div>
  )
}
