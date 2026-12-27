import { cn } from "@/lib/utils"
import type { ReactNode, Ref } from "react"

interface CardProps {
  children: ReactNode
  className?: string
  padding?: "sm" | "md" | "lg"
  ref?: Ref<HTMLDivElement>
}

const PADDING = { sm: "p-4", md: "p-5", lg: "p-6" }

export function Card({ children, className, padding = "md", ref }: CardProps) {
  return (
    <div
      ref={ref}
      data-slot="card"
      className={cn("rounded-xl bg-card text-card-foreground ring-1 ring-foreground/10", PADDING[padding], className)}
    >
      {children}
    </div>
  )
}

interface CardHeaderProps {
  icon?: ReactNode
  /** Tint of the square behind the icon. */
  iconBg?: string
  title: string
  subtitle?: string
  action?: ReactNode
  className?: string
}

export function CardHeader({ icon, iconBg = "bg-primary-light", title, subtitle, action, className }: CardHeaderProps) {
  return (
    <div data-slot="card-header" className={cn("mb-4 flex items-center gap-2.5", className)}>
      {icon && (
        <div className={cn("flex size-9 shrink-0 items-center justify-center rounded-[11px]", iconBg)}>{icon}</div>
      )}
      <div className="flex min-w-0 flex-col gap-0.5">
        <h2 className="text-base leading-snug font-bold text-foreground">{title}</h2>
        {subtitle && <span className="text-sm text-muted-foreground">{subtitle}</span>}
      </div>
      {action && <div className="ml-auto shrink-0">{action}</div>}
    </div>
  )
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn(
        "font-heading text-base leading-snug font-medium group-data-[size=sm]/card:text-sm",
        className
      )}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
        className
      )}
      {...props}
    />
  )
}


function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("px-(--card-spacing)", className)}
      {...props}
    />
  )
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        "flex items-center rounded-b-xl border-t bg-muted/50 p-(--card-spacing)",
        className
      )}
      {...props}
    />
  )
}

export {
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
}
