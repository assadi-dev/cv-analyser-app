"use client"

import { Gauge } from "lucide-react"
import { Modal } from "@/components/ui/Modal"
import { cn } from "@/lib/utils"
import {
  contextLevel,
  formatPercent,
  formatTokens,
  providerLabel,
  gaugeFill,
  type ContextLevel,
} from "../../_lib/chat-context"
import type { ChatContextApiResponse } from "../../_types/api"

const LEVEL_BAR: Record<ContextLevel, string> = {
  ok: "bg-primary",
  high: "bg-warning-text",
  full: "bg-danger",
}

interface ChatContextModalProps {
  isOpen: boolean
  onClose: () => void
  context: ChatContextApiResponse | undefined
  isLoading: boolean
  isError: boolean
}

function Characteristic({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2.5">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="min-w-0 truncate text-right font-bold text-foreground">{children}</dd>
    </div>
  )
}

/** The model the conversation runs on, and how much of what it can hold is taken. */
export function ChatContextModal({ isOpen, onClose, context, isLoading, isError }: ChatContextModalProps) {
  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      title="Mémoire de la conversation"
      icon={<Gauge size={18} className="text-primary" />}
      size="md"
    >
      <div className="px-6 py-5">
        {context ? <Details context={context} /> : <Placeholder isLoading={isLoading} isError={isError} />}
      </div>
    </Modal>
  )
}

function Placeholder({ isLoading, isError }: { isLoading: boolean; isError: boolean }) {
  return (
    <p className="text-muted-foreground" role={isError ? "alert" : "status"}>
      {isLoading && !isError ? "Chargement…" : "Impossible de récupérer les informations du modèle."}
    </p>
  )
}

function Details({ context }: { context: ChatContextApiResponse }) {
  const { context_window: window, usage_percent: percent, used_tokens: used } = context
  const hasShare = window !== null && percent !== null

  return (
    <div className="flex flex-col gap-5">
      <section aria-label="Utilisation">
        <div className="flex items-baseline justify-between gap-4">
          <span className="font-bold text-foreground">Utilisation</span>
          <span className="tabular-nums text-muted-foreground">
            {hasShare ? `${formatTokens(used)} / ${formatTokens(window)}` : formatTokens(used)}
          </span>
        </div>

        {hasShare ? (
          <>
            <div
              role="progressbar"
              aria-label="Part de la mémoire utilisée"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(gaugeFill(percent))}
              className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-muted"
            >
              <div
                className={cn("h-full rounded-full transition-[width] duration-ample ease-douce", LEVEL_BAR[contextLevel(percent)])}
                // The one dynamic value of the bar: a class cannot carry it.
                style={{ width: `${gaugeFill(percent)}%` }}
              />
            </div>
            <p className="mt-2 text-sm text-muted-foreground">{formatPercent(percent)} utilisés</p>
          </>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">
            Pourcentage indisponible : ce service ne dit pas combien son modèle peut retenir.
          </p>
        )}
      </section>

      <dl className="divide-y divide-border border-y border-border">
        <Characteristic label="Modèle">{context.model}</Characteristic>
        <Characteristic label="Service d'IA">{providerLabel(context.provider)}</Characteristic>
        <Characteristic label="Mémoire du modèle">
          {window !== null ? formatTokens(window) : <span className="font-normal text-muted-foreground">Non communiqué</span>}
        </Characteristic>
      </dl>

      <p className="text-sm text-muted-foreground">
        Une estimation de ce que votre prochain message enverra au modèle : le CV, l&apos;offre, le score, un
        résumé des anciens échanges et les derniers messages.
      </p>
    </div>
  )
}
