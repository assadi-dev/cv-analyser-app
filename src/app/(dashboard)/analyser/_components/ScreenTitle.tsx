import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

interface ScreenTitleProps {
  title: string
  children?: ReactNode
  className?: string
}

/** The focus comes here when the button that brought the screen is gone with the previous one. */
export function ScreenTitle({ title, children, className }: ScreenTitleProps) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1", className)}>
      <h1 data-screen-title tabIndex={-1} className="text-3xl leading-tight font-bold outline-none md:text-4xl">
        {title}
      </h1>
      {children && <p className="text-pretty text-muted-foreground">{children}</p>}
    </div>
  )
}
