import { cn } from "@/lib/utils"

type BadgeVariant = "success" | "warning" | "danger" | "info" | "purple" | "neutral"

interface BadgeProps {
  variant?: BadgeVariant
  children: React.ReactNode
  dot?: boolean
  className?: string
  style?: React.CSSProperties
}

const VARIANT_STYLES: Record<BadgeVariant, string> = {
  success: "bg-success-light text-success-text",
  warning: "bg-warning-light text-warning-text",
  danger:  "bg-danger-light text-danger-text",
  info:    "bg-info-light text-info-text",
  purple:  "bg-purple-light text-purple-text",
  neutral: "bg-neutral-light text-neutral-text",
}

const DOT_STYLES: Record<BadgeVariant, string> = {
  success: "bg-success",
  warning: "bg-warning",
  danger:  "bg-danger",
  info:    "bg-info",
  purple:  "bg-purple",
  neutral: "bg-neutral",
}

export function Badge({ variant = "neutral", children, dot, className, style }: BadgeProps) {
  return (
    <span
      style={style}
      className={cn(
        "inline-flex h-6 w-fit shrink-0 items-center gap-1.5 rounded-full px-2.5 text-xs font-bold whitespace-nowrap",
        VARIANT_STYLES[variant],
        className,
      )}
    >
      {dot && <span className={cn("size-1.5 shrink-0 rounded-full", DOT_STYLES[variant])} />}
      {children}
    </span>
  )
}
