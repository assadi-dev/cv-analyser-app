import { Pencil, Star, Trash2 } from "lucide-react"
import type { JobBoard } from "@/api/job-boards.api"
import { Button } from "@/components/ui/Button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu"
import { MenuDots } from "@/components/ui/menu-dots"
import { cn } from "@/lib/utils"

interface JobBoardActionsProps {
  board: JobBoard
  onFavorite: () => void
  onEdit: () => void
  onDelete: () => void
}

/** What one job board takes: three buttons, gathered in a menu on a phone. */
export function JobBoardActions({ board, onFavorite, onEdit, onDelete }: JobBoardActionsProps) {
  const star = cn(board.is_favorite && "fill-primary text-primary")

  return (
    <>
      {/* On a phone the star button is in the menu: a favorite still shows. */}
      {board.is_favorite && (
        <span className="shrink-0 sm:hidden">
          <Star aria-hidden="true" className="size-4 fill-primary text-primary" />
          <span className="sr-only">Favori</span>
        </span>
      )}
      <div className="flex shrink-0 gap-1 max-sm:hidden">
        <Button variant="ghost" size="icon-sm" aria-label={`Favori : ${board.name}`} aria-pressed={board.is_favorite} onClick={onFavorite}>
          <Star aria-hidden="true" className={star} />
        </Button>
        <Button variant="ghost" size="icon-sm" aria-label={`Modifier ${board.name}`} onClick={onEdit}>
          <Pencil aria-hidden="true" />
        </Button>
        <Button variant="ghost" size="icon-sm" aria-label={`Supprimer ${board.name}`} onClick={onDelete}>
          <Trash2 aria-hidden="true" />
        </Button>
      </div>
      <DropdownMenu>
        <MenuDots label={`Actions : ${board.name}`} className="sm:hidden" />
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={onFavorite}>
            <Star aria-hidden="true" className={star} />
            {board.is_favorite ? "Retirer des favoris" : "Ajouter aux favoris"}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onEdit}>
            <Pencil aria-hidden="true" />
            Modifier
          </DropdownMenuItem>
          <DropdownMenuItem variant="danger" onClick={onDelete}>
            <Trash2 aria-hidden="true" />
            Supprimer
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  )
}
