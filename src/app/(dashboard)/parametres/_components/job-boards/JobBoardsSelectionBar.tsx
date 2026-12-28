import { Star, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { counted, plural } from "@/lib/plural"

interface JobBoardsSelectionBarProps {
  count: number
  isSaving: boolean
  onFavorite: () => void
  onDelete: () => void
}

/** How many job boards are ticked, and what can be done with them all. */
export function JobBoardsSelectionBar({ count, isSaving, onFavorite, onDelete }: JobBoardsSelectionBarProps) {
  if (count === 0) return null

  return (
    <div role="group" aria-label="Sélection" className="flex flex-wrap items-center gap-3 rounded-xl bg-secondary px-4 py-3">
      <p aria-live="polite" className="mr-auto font-bold text-secondary-foreground">
        {counted(count, "job board")} {plural(count, "sélectionné")}
      </p>
      <Button variant="outline" size="sm" loading={isSaving} onClick={onFavorite}>
        {!isSaving && <Star aria-hidden="true" />}
        Ajouter aux favoris
      </Button>
      <Button variant="danger" size="sm" onClick={onDelete}>
        <Trash2 aria-hidden="true" />
        Supprimer la sélection
      </Button>
    </div>
  )
}
