import { Info } from "lucide-react"
import type { LoginReason } from "@/lib/login-url"

const TEXT: Record<LoginReason, string> = {
  expiree: "Votre session a expiré. Reconnectez-vous pour continuer.",
  requise: "Connectez-vous pour ouvrir cette page.",
}

export function SessionNotice({ reason }: { reason: LoginReason }) {
  return (
    <p
      role="status"
      className="flex items-start gap-2.5 rounded-[15px] border-2 border-contour bg-muted px-4 py-3 font-semibold text-secondary-foreground"
    >
      <Info className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
      <span>{TEXT[reason]}</span>
    </p>
  )
}
