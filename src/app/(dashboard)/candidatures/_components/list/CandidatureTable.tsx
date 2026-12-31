import MovingRow from "@/components/motion/MovingRow"
import MovingRows from "@/components/motion/MovingRows"
import { Checkbox } from "@/components/ui/checkbox"
import { cn } from "@/lib/utils"
import { describeJob, describeSentAt } from "../../_lib/describe-card"
import { CompanyInitial } from "../CompanyInitial"
import { OpenCardButton } from "../OpenCardButton"
import { ScoreOrAnalyse } from "../ScoreOrAnalyse"
import { StatusSelect } from "../StatusSelect"
import { RowActions } from "./RowActions"
import type { CardRowsProps } from "./types"

const HEAD = "h-11 px-3 text-left text-sm font-medium text-muted-foreground"

/** The candidatures on a wide screen. */
export function CandidatureTable({ cards, order, newIds, selection, onOpen, onStatusChange, onEdit, onDelete }: CardRowsProps) {
  return (
    <table className="w-full max-lg:hidden">
      <thead>
        <tr className="border-b">
          <th scope="col" className="w-px pr-1 pl-5">
            <span className="flex">
              <Checkbox
                aria-label="Sélectionner toutes les candidatures affichées"
                checked={selection.isAll}
                indeterminate={!selection.isAll && selection.selected.length > 0}
                onCheckedChange={selection.toggleAll}
              />
            </span>
          </th>
          <th scope="col" className={HEAD}>Entreprise</th>
          <th scope="col" className={HEAD}>Poste</th>
          <th scope="col" className={HEAD}>Score</th>
          <th scope="col" className={cn(HEAD, "max-xl:hidden")}>Envoyée le</th>
          <th scope="col" className={cn(HEAD, "text-center")}>Statut</th>
          <th scope="col" className={cn(HEAD, "w-px pr-5 text-center")}>Actions</th>
        </tr>
      </thead>
      <tbody className="divide-y">
        <MovingRows order={order}>
          {cards.map((card) => (
            <MovingRow
              key={card.id}
              as="tr"
              isNew={newIds.includes(card.id)}
              className={cn("transition-colors hover:bg-muted/50", selection.has(card.id) && "bg-muted/50")}
            >
              <td className="pr-1 pl-5">
                <span className="flex">
                  <Checkbox
                    aria-label={`Sélectionner ${card.company_name}`}
                    checked={selection.has(card.id)}
                    onCheckedChange={(checked) => selection.toggle(card.id, checked)}
                  />
                </span>
              </td>
              <td className="p-3">
                <div className="flex items-center gap-3">
                  <CompanyInitial name={card.company_name} />
                  <div className="flex min-w-0 flex-col items-start">
                    <OpenCardButton card={card} onOpen={() => onOpen(card.id)} />
                    <span className="text-sm text-muted-foreground">{card.company_city ?? "Ville non précisée"}</span>
                  </div>
                </div>
              </td>
              <td className="px-3">
                <span className="block font-semibold wrap-anywhere">{card.job_title}</span>
                <span className="text-sm text-muted-foreground">{describeJob(card)}</span>
              </td>
              <td className="px-3"><ScoreOrAnalyse card={card} /></td>
              <td className="px-3 whitespace-nowrap text-muted-foreground max-xl:hidden">{describeSentAt(card)}</td>
              <td className="px-3">
                <div className="flex justify-center">
                  <StatusSelect card={card} onChange={(status) => onStatusChange(card.id, status)} />
                </div>
              </td>
              <td className="pr-5 pl-3">
                <div className="flex justify-center">
                  <RowActions card={card} onOpen={() => onOpen(card.id)} onEdit={() => onEdit(card)} onDelete={() => onDelete(card)} />
                </div>
              </td>
            </MovingRow>
          ))}
        </MovingRows>
      </tbody>
    </table>
  )
}
