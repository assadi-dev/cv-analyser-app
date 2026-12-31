"use client"

import Link from "next/link"
import { CircleAlert, KeyRound, Pencil, RotateCcw, SlidersHorizontal } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { buttonVariants } from "@/components/ui/button-variants"
import { Card } from "@/components/ui/Card"
import { useAnalyseStore, type AnalyseFailure } from "@/store/analyse.store"
import { useRunAnalysis } from "../../_hooks/useRunAnalysis"
import { describeFailure } from "../../_lib/analyse-failure"
import { stepAfter } from "../../_lib/analyse-steps"
import { ScreenTitle } from "../ScreenTitle"
import { OTHER_RUN_NOTICE_ID, OtherRunNotice } from "./OtherRunNotice"
import { StepList } from "./StepList"

const SETTINGS = {
  key: { icon: KeyRound, label: "Vérifier ma clé" },
  settings: { icon: SlidersHorizontal, label: "Régler mon service d'IA" },
}

export function FailedScreen({ failure }: { failure: AnalyseFailure }) {
  const edit = useAnalyseStore((state) => state.edit)
  const isWaiting = useAnalyseStore(({ aside }) => Boolean(aside?.run))
  const run = useRunAnalysis()
  const { title, text, wayOut } = describeFailure(failure)
  const settings = wayOut === "key" || wayOut === "settings" ? SETTINGS[wayOut] : null

  // The one that gets out of it comes first, and is the only one in full colour.
  const relaunch = (
    <Button
      key="relaunch"
      size="lg"
      variant={wayOut === "retry" ? "primary" : "outline"}
      disabled={isWaiting}
      aria-describedby={isWaiting ? OTHER_RUN_NOTICE_ID : undefined}
      onClick={() => void run()}
    >
      <RotateCcw aria-hidden="true" />
      Relancer l&apos;analyse
    </Button>
  )
  const change = (
    <Button key="change" size="lg" variant={wayOut === "edit" ? "primary" : "outline"} onClick={edit}>
      <Pencil aria-hidden="true" />
      Modifier le CV ou l&apos;offre
    </Button>
  )

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <ScreenTitle title="L'analyse s'est arrêtée" className="arrive">
        Votre CV et l&apos;offre sont gardés. Vous pouvez relancer sans rien ressaisir.
      </ScreenTitle>
      <Card padding="sm" className="arrive rang-1 flex flex-col gap-4 overflow-hidden">
        <div role="alert" className="flex items-start gap-3 rounded-[15px] bg-warning-light px-4 py-3 text-warning-text">
          <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-bold">{title}</p>
            <p>{text}</p>
          </div>
        </div>
        <StepList step={failure.step ?? stepAfter(null)} isStopped />
        <div className="-mx-4 -mb-4 flex flex-wrap gap-3 border-t bg-muted/50 p-4 pb-5 max-sm:*:w-full">
          {isWaiting && <OtherRunNotice />}
          {settings ? (
            <>
              <Link href="/parametres?section=ai" className={buttonVariants({ size: "lg" })}>
                <settings.icon aria-hidden="true" />
                {settings.label}
              </Link>
              {relaunch}
            </>
          ) : wayOut === "edit" ? (
            change
          ) : (
            [relaunch, change]
          )}
        </div>
      </Card>
    </div>
  )
}
