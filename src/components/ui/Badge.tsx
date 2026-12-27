import { cn } from "@/lib/utils"
import type { CandidatureStatus } from "@/types"

type BadgeVariant = "success" | "warning" | "danger" | "info" | "purple" | "neutral"

interface BadgeProps {
  variant?: BadgeVariant
  children: React.ReactNode
  dot?: boolean
  className?: string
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

export function Badge({ variant = "neutral", children, dot, className }: BadgeProps) {
  return (
    <span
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

// ─── Score badge ──────────────────────────────────────────────────────────────

export function ScoreBadge({ score }: { score: number }) {
  const variant: BadgeVariant = score >= 80 ? "success" : score >= 60 ? "warning" : "neutral"
  return <Badge variant={variant}>{score}%</Badge>
}

// ─── Status badge ─────────────────────────────────────────────────────────────

const STATUS_MAP: Record<CandidatureStatus, { label: string; variant: BadgeVariant }> = {
  to_send:   { label: "À envoyer",  variant: "neutral" },
  sent:      { label: "Envoyée",    variant: "info" },
  interview: { label: "Entretien",  variant: "purple" },
  rejected:  { label: "Refusée",    variant: "danger" },
  accepted:  { label: "Acceptée",   variant: "success" },
}

export function StatusBadge({ status }: { status: CandidatureStatus }) {
  const { label, variant } = STATUS_MAP[status]
  return <Badge variant={variant} dot>{label}</Badge>
}
