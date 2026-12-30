"use client"

import Link from "next/link"
import { Check, CircleAlert, CircleStop } from "lucide-react"
import { buttonVariants } from "@/components/ui/button-variants"
import type { TrackedView } from "@/hooks/useTrackedAnalysis"
import { INDICATOR_ATTRIBUTE } from "@/lib/analysis-indicator"
import { cn } from "@/lib/utils"
import { ProgressRing } from "./ProgressRing"

const READY_MARK = (
  <span className="flex size-6 items-center justify-center rounded-full bg-primary-foreground text-primary">
    <Check className="size-3.75" strokeWidth={3.5} />
  </span>
)

/** `short`: on the narrowest phones. `hint`: where it leads, for a screen reader. */
const LOOKS = {
  running: { variant: "outline", label: "Analyse en cours", short: "En cours", hint: "La voir" },
  ready: { variant: "primary", label: "Résultat prêt", short: "Résultat prêt", hint: "Le voir" },
  failed: { variant: "warning", label: "Échec de l'analyse", short: "Échec", hint: "Voir pourquoi" },
  interrupted: { variant: "warning", label: "Analyse interrompue", short: "Interrompue", hint: "La relancer" },
} as const

/**
 * Takes the place of the logo. Flat while the analysis runs, raised once it
 * waits for a click. On a wide screen every state has the same width: the links
 * next to it do not move from one to the next.
 */
export function AnalysisIndicator({ status, progress, href }: TrackedView) {
  const { variant, label, short, hint } = LOOKS[status]
  const isRunning = status === "running"

  return (
    <Link
      // A new state comes in with its own small bounce.
      key={status}
      href={href}
      {...{ [INDICATOR_ATTRIBUTE]: status }}
      aria-label={`${label}${isRunning ? `, ${progress} %` : ""}. ${hint}`}
      className={cn(
        buttonVariants({ variant }),
        "animate-in fade-in zoom-in-85 duration-420 ease-[cubic-bezier(.3,1.5,.5,1)] max-[360px]:gap-1.5 max-[360px]:pr-2.5 max-[360px]:text-sm lg:min-w-59",
        isRunning ? "pr-3 pl-1.5 [--tranche:0px]" : "pr-3.5 pl-2.5",
      )}
    >
      {isRunning && <ProgressRing progress={progress} />}
      {status === "ready" && READY_MARK}
      {status === "failed" && <CircleAlert className="size-5.5" aria-hidden="true" />}
      {status === "interrupted" && <CircleStop className="size-5.5" aria-hidden="true" />}
      <span className="max-[380px]:hidden">{label}</span>
      <span className="min-[380px]:hidden">{short}</span>
      {isRunning && (
        <span className="min-w-10.5 text-right font-heading text-base font-bold text-foreground tabular-nums">{progress} %</span>
      )}
    </Link>
  )
}
