"use client"

import Link from "next/link"
import { CircleAlert, KeyRound, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { buttonVariants } from "@/components/ui/button-variants"
import { describeFailure } from "../../_lib/analyse-failure"
import { ChatBubble } from "./ChatBubble"

interface ChatLostAnswerProps {
  /** What the API said was wrong, when it did. */
  cause: string | null
  onRetry: () => void
}

/** Takes the place of the answer that did not come. The question stays above: nothing to type again. */
export function ChatLostAnswer({ cause, onRetry }: ChatLostAnswerProps) {
  const { title, wayOut } = describeFailure({ code: "", cause: cause ?? undefined, step: null })
  const isInSettings = wayOut === "key" || wayOut === "settings"

  return (
    <ChatBubble author="assistant">
      <p role="alert" className="flex items-start gap-2 font-bold">
        <CircleAlert className="mt-0.5 size-5 shrink-0 text-warning-text" aria-hidden="true" />
        {isInSettings ? `${title}.` : "La réponse n'est pas arrivée."}
      </p>
      <div className="mt-3 mb-1.5 flex flex-wrap gap-3">
        {isInSettings && (
          <Link href="/parametres?section=ai" className={buttonVariants()}>
            <KeyRound aria-hidden="true" />
            {wayOut === "key" ? "Vérifier ma clé" : "Régler mon service d'IA"}
          </Link>
        )}
        <Button variant="outline" onClick={onRetry}>
          <RotateCcw aria-hidden="true" />
          Réessayer
        </Button>
      </div>
    </ChatBubble>
  )
}
