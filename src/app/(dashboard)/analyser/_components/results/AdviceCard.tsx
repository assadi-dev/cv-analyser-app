"use client"

import { useRef } from "react"
import { ArrowRight, Check, Undo2 } from "lucide-react"
import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { Card } from "@/components/ui/Card"
import type { DemandAnswer } from "@/store/answers.store"
import type { Demands } from "../../_hooks/useDemands"
import { withoutMarks } from "../../_lib/markdown-text"
import { AdviceText } from "./AdviceText"

/** What the user has just said takes the place of the advice. */
const ANSWERED: Record<DemandAnswer, string> = {
  added: "C'est noté. La prochaine analyse vérifiera votre nouvelle ligne.",
  skipped: "On la laisse de côté. Un manque assumé vaut mieux qu'une ligne inventée.",
}

export function AdviceCard({ selected, next, select, answer }: Demands) {
  const actionsRef = useRef<HTMLDivElement>(null)
  if (!selected) return null

  const { id, label, state, mentions, advice } = selected
  const isAnswered = state === "added" || state === "skipped"

  /** The button pressed goes away: the focus goes to the one that takes its place. */
  function act(action: () => void) {
    action()
    requestAnimationFrame(() => actionsRef.current?.querySelector("button")?.focus({ preventScroll: true }))
  }

  return (
    <Card padding="sm" className="flex min-h-54 flex-col gap-4 overflow-hidden">
      <div role="region" aria-label="Conseil" aria-live="polite" className="flex flex-1 flex-col gap-3">
        <div className="flex flex-col gap-1">
          <p className="flex flex-wrap items-center gap-2 text-sm">
            <b>{label}</b>
            {state === "todo" && mentions > 1 && <Badge variant="warning">Cité {mentions} fois dans l&apos;offre</Badge>}
          </p>
          <h2 className="text-2xl leading-snug font-bold text-balance">{withoutMarks(advice.title)}</h2>
        </div>
        <AdviceText content={isAnswered ? ANSWERED[state] : advice.text} className="text-base" />
      </div>
      {state !== "covered" && (
        <div ref={actionsRef} className="-mx-4 -mb-4 flex flex-wrap gap-3 border-t bg-muted/50 p-4 pb-5 max-sm:*:w-full">
          {isAnswered ? (
            <>
              {next && (
                <Button size="lg" onClick={() => act(() => select(next.id))}>
                  Demande suivante
                  <ArrowRight aria-hidden="true" />
                </Button>
              )}
              <Button size="lg" variant="outline" onClick={() => act(() => answer(id, null))}>
                <Undo2 aria-hidden="true" />
                Annuler
              </Button>
            </>
          ) : (
            <>
              <Button size="lg" onClick={() => act(() => answer(id, "added"))}>
                <Check aria-hidden="true" />
                C&apos;est ajouté à mon CV
              </Button>
              <Button size="lg" variant="outline" onClick={() => act(() => answer(id, "skipped"))}>
                Je ne l&apos;ai pas pratiqué
              </Button>
            </>
          )}
        </div>
      )}
    </Card>
  )
}
