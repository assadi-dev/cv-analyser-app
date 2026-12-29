"use client"

import { Mail } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { counted } from "@/lib/plural"
import { useResendLink } from "../../_hooks/useResendLink"

/** Above every page until the address is confirmed. */
export function ConfirmEmailBanner({ email, daysLeft }: { email: string; daysLeft: number }) {
  const { mutate: resend, isPending } = useResendLink()

  return (
    <aside
      aria-label="Adresse à confirmer"
      className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-[15px] bg-warning-light px-4 py-3 text-warning-text"
    >
      <Mail className="size-5 shrink-0 max-sm:hidden" aria-hidden="true" />
      <div className="min-w-0 flex-1 basis-64 text-pretty">
        <p className="font-bold">Confirmez votre adresse e-mail</p>
        <p className="text-sm">
          Ouvrez le lien envoyé à <span className="font-semibold wrap-anywhere">{email}</span>. Sans confirmation, votre
          compte se met en pause dans {counted(daysLeft, "jour")}.
        </p>
      </div>
      <Button variant="outline" size="sm" className="max-sm:w-full" loading={isPending} onClick={() => resend()}>
        Renvoyer le lien
      </Button>
    </aside>
  )
}
