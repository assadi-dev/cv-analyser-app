import MovingRow from "@/components/motion/MovingRow"
import MovingRows from "@/components/motion/MovingRows"
import { Checkbox } from "@/components/ui/checkbox"
import { describeOnOneLine } from "../../_lib/describe-card"
import { CompanyInitial } from "../CompanyInitial"
import { OpenCardButton } from "../OpenCardButton"
import { ScoreOrAnalyse } from "../ScoreOrAnalyse"
import { StatusSelect } from "../StatusSelect"
import { RowMenu } from "./RowMenu"
import type { CardRowsProps } from "./types"

/** The same candidatures on a phone: one block each. */
export function CandidatureBlocks({ cards, order, newIds, selection, onOpen, onStatusChange, onEdit, onDelete }: CardRowsProps) {
  return (
    <ul className="flex flex-col divide-y lg:hidden">
      <MovingRows order={order}>
        {cards.map((card) => (
          <MovingRow key={card.id} as="li" isNew={newIds.includes(card.id)} className="flex flex-col gap-3 p-4">
            <div className="flex items-start gap-3">
              <span className="flex h-11 items-center">
                <Checkbox
                  aria-label={`Sélectionner ${card.company_name}`}
                  checked={selection.has(card.id)}
                  onCheckedChange={(checked) => selection.toggle(card.id, checked)}
                />
              </span>
              <CompanyInitial name={card.company_name} />
              <div className="flex min-w-0 flex-1 flex-col items-start">
                <OpenCardButton card={card} onOpen={() => onOpen(card.id)} />
                <span className="leading-snug wrap-anywhere">{card.job_title}</span>
                <span className="text-sm text-muted-foreground">{describeOnOneLine(card)}</span>
              </div>
              <RowMenu card={card} onOpen={() => onOpen(card.id)} onEdit={() => onEdit(card)} onDelete={() => onDelete(card)} />
            </div>
            <div className="flex min-h-9 items-center justify-between gap-3">
              <StatusSelect card={card} onChange={(status) => onStatusChange(card.id, status)} />
              <ScoreOrAnalyse card={card} />
            </div>
          </MovingRow>
        ))}
      </MovingRows>
    </ul>
  )
}
