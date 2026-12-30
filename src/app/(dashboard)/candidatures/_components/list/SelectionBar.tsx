import { Trash2 } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { counted, plural } from "@/lib/plural"
import type { CardSelection } from "../../_hooks/useCardSelection"

/** How many candidatures are ticked, and what can be done with them all. */
export function SelectionBar({ selection, onDelete }: { selection: CardSelection; onDelete: () => void }) {
  const count = selection.selected.length
  if (count === 0) return null

  return (
    <div role="group" aria-label="Sélection" className="flex flex-wrap items-center gap-3 border-b bg-secondary px-4 py-3 md:px-5">
      <p aria-live="polite" className="mr-auto font-bold text-secondary-foreground">
        {counted(count, "candidature")} {plural(count, "sélectionnée")}
      </p>
      {!selection.isAll && (
        <Button variant="outline" size="sm" onClick={() => selection.toggleAll(true)}>Tout sélectionner</Button>
      )}
      <Button variant="outline" size="sm" onClick={() => selection.toggleAll(false)}>Désélectionner</Button>
      <Button variant="danger" size="sm" onClick={onDelete}>
        <Trash2 aria-hidden="true" />
        Supprimer la sélection
      </Button>
    </div>
  )
}
