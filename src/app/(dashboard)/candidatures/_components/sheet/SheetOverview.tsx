"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { Pencil, RotateCcw, Trash2 } from "lucide-react"
import { useCvs } from "@/hooks/useCvs"
import { Button } from "@/components/ui/Button"
import { SheetClose, SheetTitle } from "@/components/ui/sheet"
import type { BoardCard, CandidatureDetail, CandidatureStatus } from "@/types"
import type { CandidatureStepId } from "../../_lib/candidature-steps"
import { workModeLabel } from "../../_lib/choices"
import { describeSentAt, NO_JOB_BOARD, UNKNOWN } from "../../_lib/describe-card"
import { CompanyInitial } from "../CompanyInitial"
import { StatusSelect } from "../StatusSelect"
import { DeleteCandidature } from "./DeleteCandidature"
import { DocumentRow } from "./DocumentRow"
import OfferLink from "./OfferLink"
import { ScorePanel } from "./ScorePanel"
import type { SheetDocument } from "./types"

interface SheetOverviewProps {
  card: BoardCard
  /** Undefined until it is loaded. */
  detail: CandidatureDetail | undefined
  isDetailError: boolean
  onRetryDetail: () => void
  /** Where the focus comes back to, after a document. */
  returnTo: SheetDocument | null
  isDeleting: boolean
  onStatusChange: (status: CandidatureStatus) => void
  onRead: (document: SheetDocument) => void
  onEdit: (step?: CandidatureStepId) => void
  onDelete: () => void
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="max-w-[70%] shrink-0 text-right font-semibold wrap-anywhere">{children}</dd>
    </div>
  )
}

/** Everything about one candidature, at a glance. */
export function SheetOverview({
  card,
  detail,
  isDetailError,
  onRetryDetail,
  returnTo,
  isDeleting,
  onStatusChange,
  onRead,
  onEdit,
  onDelete,
}: SheetOverviewProps) {
  const { cvs, isLoading: areCvsLoading } = useCvs()
  const [isAsking, setIsAsking] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (returnTo) rootRef.current?.querySelector<HTMLElement>(`[data-document="${returnTo}"]`)?.focus()
  }, [returnTo])

  function keep() {
    setIsAsking(false)
    requestAnimationFrame(() => rootRef.current?.querySelector<HTMLElement>("[data-delete]")?.focus())
  }

  const cv = cvs.find((candidate) => candidate.id === card.cv_id)
  const cvName = !card.cv_id ? null : (cv?.name ?? (areCvsLoading ? undefined : "CV joint"))
  // On error, the reason and the way out are under the rows.
  const offer = detail ? detail.job_description?.trim() || null : undefined

  return (
    <div ref={rootRef} className="flex min-h-full flex-col gap-5 p-5">
      <div className="flex items-start gap-3">
        <CompanyInitial name={card.company_name} className="size-12 text-xl" />
        <div className="min-w-0 flex-1">
          <SheetTitle className="wrap-anywhere">{card.company_name}</SheetTitle>
          <p className="wrap-anywhere text-muted-foreground">{card.job_title}</p>
        </div>
        <SheetClose aria-label="Fermer la fiche" />
      </div>

      <div className="flex items-center justify-between gap-4">
        <span className="font-bold">Statut</span>
        <StatusSelect card={card} onChange={onStatusChange} />
      </div>

      <ScorePanel card={card} />

      <div className="flex flex-col gap-3">
        <ul aria-label="Documents" className="flex flex-col divide-y rounded-xl border px-4">
          <DocumentRow
            id="offer"
            title="L'offre"
            preview={offer}
            empty="Pas encore de texte"
            viewLabel="Voir l'offre"
            addLabel="Ajouter l'offre"
            onView={() => onRead("offer")}
            onAdd={() => onEdit("offer")}
          />
          <DocumentRow
            id="cv"
            title="CV"
            preview={cvName}
            empty="Aucun CV joint"
            viewLabel="Voir le CV"
            addLabel="Ajouter un CV"
            onView={() => onRead("cv")}
            onAdd={() => onEdit("cv")}
            disabled={!detail}
          />
          <DocumentRow
            id="notes"
            title="Notes"
            preview={card.notes?.trim() || null}
            empty="Aucune note"
            viewLabel="Voir les notes"
            addLabel="Ajouter des notes"
            onView={() => onRead("notes")}
            onAdd={() => onRead("notes")}
          />
        </ul>
        {isDetailError && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-warning-light p-4 text-warning-text">
            <p>L&apos;offre et les contacts ne se chargent pas.</p>
            <Button variant="outline" size="sm" onClick={onRetryDetail}>
              <RotateCcw aria-hidden="true" />
              Réessayer
            </Button>
          </div>
        )}
      </div>

      <dl className="flex flex-col divide-y">
        <Fact label="Ville">{card.company_city ?? UNKNOWN}</Fact>
        <Fact label="Contrat">{card.contract_type ?? UNKNOWN}</Fact>
        <Fact label="Mode de travail">{workModeLabel(card.work_mode) ?? UNKNOWN}</Fact>
        <Fact label="Job board">{card.job_board?.name ?? NO_JOB_BOARD}</Fact>
        {card.source_name && <Fact label="Nom de l'offre">{card.source_name}</Fact>}
        <Fact label="Lien de l'offre">
          <OfferLink url={card.source_url} onAdd={() => onEdit("offer")} disabled={!detail} />
        </Fact>
        <Fact label="Envoyée le">{describeSentAt(card)}</Fact>
        {detail?.contacts.map((contact) => (
          <Fact key={contact.id} label={contact.name}>
            <a
              href={`${contact.contact_type === "email" ? "mailto" : "tel"}:${contact.value.replace(/\s/g, "")}`}
              className="zone-tactile relative rounded-sm text-accent-foreground underline underline-offset-4"
            >
              {contact.value}
            </a>
          </Fact>
        ))}
      </dl>

      <div className="mt-auto border-t pt-5">
        {isAsking ? (
          <DeleteCandidature card={card} isPending={isDeleting} onCancel={keep} onConfirm={onDelete} />
        ) : (
          <div className="flex gap-3">
            <Button data-edit variant="outline" className="flex-1" disabled={!detail} onClick={() => onEdit()}>
              <Pencil aria-hidden="true" />
              Modifier
            </Button>
            <Button data-delete variant="danger" onClick={() => setIsAsking(true)}>
              <Trash2 aria-hidden="true" />
              Supprimer
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
