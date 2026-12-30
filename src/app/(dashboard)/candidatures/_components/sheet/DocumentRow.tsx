import { Eye, Plus } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { Skeleton } from "@/components/ui/skeleton"

interface DocumentRowProps {
  id: string
  title: string
  /** Null when there is none; undefined while it is not known. */
  preview: string | null | undefined
  empty: string
  viewLabel: string
  addLabel: string
  onView: () => void
  onAdd: () => void
  /** What to add it with is not loaded. */
  disabled?: boolean
}

/** A document of the candidature: the button reads it, or adds it when it is missing. */
export function DocumentRow({ id, title, preview, empty, viewLabel, addLabel, onView, onAdd, disabled }: DocumentRowProps) {
  const isKnown = preview !== undefined
  return (
    <li className="flex items-center justify-between gap-4 py-3">
      <span className="flex min-w-0 flex-col">
        <b>{title}</b>
        {isKnown ? (
          <span className="truncate text-sm text-muted-foreground">{preview ?? empty}</span>
        ) : (
          <Skeleton className="mt-1 h-3.5 w-40" />
        )}
      </span>
      <Button
        variant="outline"
        size="sm"
        data-document={id}
        aria-label={preview === null ? addLabel : viewLabel}
        disabled={!isKnown || (preview === null && disabled)}
        onClick={preview === null ? onAdd : onView}
      >
        {preview === null ? <Plus aria-hidden="true" /> : <Eye aria-hidden="true" />}
        {preview === null ? "Ajouter" : "Voir"}
      </Button>
    </li>
  )
}
