"use client"

import { Gauge } from "lucide-react"
import { Modal } from "@/components/ui/Modal"
import { cn } from "@/lib/utils"
import {
  contextLevel,
  formatPercent,
  formatTokens,
  providerLabel,
  ringFill,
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
      <dt className="text-[13px] text-text-muted">{label}</dt>
      <dd className="min-w-0 truncate text-right text-[14px] font-medium text-text-primary">{children}</dd>
    </div>
  )
}

/** The model the discussion runs on, and how much of its context window is taken. */
export function ChatContextModal({ isOpen, onClose, context, isLoading, isError }: ChatContextModalProps) {
  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      title="Fenêtre de contexte"
      icon={<Gauge size={15} className="text-primary" />}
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
    <p className="text-[14px] text-text-muted" role={isError ? "alert" : "status"}>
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
          <span className="text-[14px] font-medium text-text-primary">Utilisation</span>
          <span className="font-mono text-[14px] tabular-nums text-text-secondary">
            {hasShare ? `${formatTokens(used)} / ${formatTokens(window)}` : formatTokens(used)}
          </span>
        </div>

        {hasShare ? (
          <>
            <div
              role="progressbar"
              aria-label="Part de la fenêtre de contexte utilisée"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(ringFill(percent))}
              className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-surface-muted"
            >
              <div
                className={cn("h-full rounded-full transition-[width] duration-500", LEVEL_BAR[contextLevel(percent)])}
                // The one dynamic value of the bar: a class cannot carry it.
                style={{ width: `${ringFill(percent)}%` }}
              />
            </div>
            <p className="mt-2 text-[13px] text-text-muted">{formatPercent(percent)} utilisé</p>
          </>
        ) : (
          <p className="mt-2 text-[13px] text-text-muted">
            Pourcentage indisponible : ce fournisseur ne publie pas la taille de la fenêtre de contexte.
          </p>
        )}
      </section>

      <dl className="divide-y divide-border border-y border-border">
        <Characteristic label="Modèle">{context.model}</Characteristic>
        <Characteristic label="Fournisseur">{providerLabel(context.provider)}</Characteristic>
        <Characteristic label="Contexte">
          {window !== null ? formatTokens(window) : <span className="font-normal text-text-muted">Non communiqué</span>}
        </Characteristic>
      </dl>

      <p className="text-[12px] text-text-subtle">
        Estimation de ce que le prochain message enverrait au modèle : CV, offre, score, résumé des échanges
        anciens et derniers messages.
      </p>
    </div>
  )
}
