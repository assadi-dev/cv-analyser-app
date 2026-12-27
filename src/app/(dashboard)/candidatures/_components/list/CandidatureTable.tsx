import { cn } from "@/lib/utils"
import { describeJob, describeSentAt } from "../../_lib/describe-card"
import { CompanyInitial } from "../CompanyInitial"
import { OpenCardButton } from "../OpenCardButton"
import { ScoreOrAnalyse } from "../ScoreOrAnalyse"
import { StatusSelect } from "../StatusSelect"
import type { CardRowsProps } from "./types"

const HEAD = "h-11 px-3 text-left text-sm font-medium text-muted-foreground"

/** The candidatures on a wide screen. */
export function CandidatureTable({ cards, onOpen, onStatusChange }: CardRowsProps) {
  return (
    <table className="w-full max-md:hidden">
      <thead>
        <tr className="border-b">
          <th scope="col" className={cn(HEAD, "pl-5")}>Entreprise</th>
          <th scope="col" className={HEAD}>Poste</th>
          <th scope="col" className={HEAD}>Score</th>
          <th scope="col" className={cn(HEAD, "max-lg:hidden")}>Envoyée le</th>
          <th scope="col" className={cn(HEAD, "pr-5")}>Statut</th>
        </tr>
      </thead>
      <tbody className="divide-y">
        {cards.map((card) => (
          <tr key={card.id} className="transition-colors hover:bg-muted/50">
            <td className="py-3 pr-3 pl-5">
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
            <td className="px-3 whitespace-nowrap text-muted-foreground max-lg:hidden">{describeSentAt(card)}</td>
            <td className="pr-5 pl-3"><StatusSelect card={card} onChange={(status) => onStatusChange(card.id, status)} /></td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
