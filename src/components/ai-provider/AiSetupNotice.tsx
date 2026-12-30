"use client"

import Link from "next/link"
import { KeyRound } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { buttonVariants } from "@/components/ui/button-variants"
import type { AiSetupText } from "@/lib/ai-provider/setup"
import { cn } from "@/lib/utils"

interface AiSetupNoticeProps {
  text: AiSetupText
  /** Opens the setup on the spot. Without it, the button leads to the settings. */
  onOpen?: () => void
}

/** Above the content of a page, which stays usable, as long as the AI service is not ready. */
export function AiSetupNotice({ text: { title, description, consequence, action }, onOpen }: AiSetupNoticeProps) {
  const label = `${action} : ${title}`

  return (
    <section
      aria-label="Service d'IA à régler"
      className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl bg-warning-light px-4 py-3.5 text-warning-text md:px-6"
    >
      <KeyRound className="size-6 shrink-0 max-sm:hidden" aria-hidden="true" />
      <div className="min-w-0 flex-1 basis-60">
        <h2 className="font-sans text-lg leading-snug font-bold">{title}</h2>
        <p className="text-pretty">{description} {consequence}</p>
      </div>
      {onOpen ? (
        <Button variant="outline" className="max-sm:w-full" data-next-step aria-label={label} onClick={onOpen}>{action}</Button>
      ) : (
        <Link href="/parametres?section=ai" aria-label={label} className={cn(buttonVariants({ variant: "outline" }), "max-sm:w-full")}>{action}</Link>
      )}
    </section>
  )
}
