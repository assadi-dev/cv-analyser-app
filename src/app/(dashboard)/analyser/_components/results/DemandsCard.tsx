import { Check, Minus } from "lucide-react"
import { SectionCard } from "@/components/layout/SectionCard"
import type { Demands } from "../../_hooks/useDemands"
import { DemandDot } from "../demands/DemandDot"
import { DemandPills } from "../demands/DemandPills"

export function DemandsCard({ demands, selected, select }: Demands) {
  if (demands.length === 0) {
    return (
      <SectionCard title="Les demandes de l'offre" className="flex-1">
        <p className="text-pretty text-muted-foreground">
          Aucun mot-clé repéré dans cette offre. Vérifiez que vous avez collé la description du poste en entier.
        </p>
      </SectionCard>
    )
  }
  return (
    <SectionCard
      title="Les demandes de l'offre"
      description="Choisissez-en une pour lire son conseil."
      className="flex-1"
      footer={
        <>
          <span className="flex items-center gap-2">
            <Check className="size-4 text-primary" strokeWidth={3} aria-hidden="true" />
            Dans votre CV
          </span>
          <span className="flex items-center gap-2">
            <DemandDot state="todo" />
            À ajouter
          </span>
          {demands.some(({ state }) => state === "skipped") && (
            <span className="flex items-center gap-2">
              <Minus className="size-4" aria-hidden="true" />
              Laissée de côté
            </span>
          )}
        </>
      }
    >
      <DemandPills demands={demands} selectedId={selected?.id} onSelect={select} isStaggered aria-label="Les demandes de l'offre" />
    </SectionCard>
  )
}
