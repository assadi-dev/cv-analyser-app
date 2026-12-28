"use client"

import { useState } from "react"
import { ChevronLeft, ChevronRight, Pencil, Plus, Search, Star, Trash2 } from "lucide-react"
import type { JobBoard, JobBoardSort } from "@/api/job-boards.api"
import { LoadError } from "@/components/layout/LoadError"
import { Button } from "@/components/ui/Button"
import { Checkbox } from "@/components/ui/checkbox"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { JobBoardLogo } from "@/components/ui/job-board-logo"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { useRetry } from "@/hooks/useRetry"
import { cn } from "@/lib/utils"
import { useCardSelection } from "../../../candidatures/_hooks/useCardSelection"
import { useSetFavoriteJobBoards } from "../../_hooks/useSetFavoriteJobBoards"
import { useJobBoardSearch } from "../../_hooks/useJobBoardSearch"
import { SettingsCard } from "../SettingsCard"
import { DeleteJobBoardsModal } from "./DeleteJobBoardsModal"
import { JobBoardFormModal } from "./JobBoardFormModal"
import { JobBoardsSelectionBar } from "./JobBoardsSelectionBar"

const SORT_OPTIONS: { value: JobBoardSort; label: string }[] = [
  { value: "name", label: "Nom (A à Z)" },
  { value: "created_at", label: "Plus récents" },
]

export function JobBoardsCard() {
  const { search, setSearch, sort, setSort, setPage, result, isSearching, isLoading, isError, isFetching, refetch } =
    useJobBoardSearch()
  const jobBoards = result?.items ?? []
  const { zoneRef, retry } = useRetry<HTMLDivElement>(refetch)
  const favorite = useSetFavoriteJobBoards()
  const selection = useCardSelection(jobBoards)
  /** `null`: the form of a new one. `undefined`: no form. */
  const [edited, setEdited] = useState<JobBoard | null>()
  const [deleted, setDeleted] = useState<JobBoard[]>()

  return (
    <div ref={zoneRef} tabIndex={-1} className="outline-none">
      <SettingsCard
        title="Job boards"
        description="Seuls les favoris sont proposés quand vous ajoutez une candidature."
        action={
          !isLoading &&
          !isError && (
            <Button variant="outline" data-add-job-board onClick={() => setEdited(null)}>
              <Plus aria-hidden="true" />
              {/* The words that do not fit beside the title on a phone stay in the name of the button. */}
              <span>
                Ajouter<span className="max-sm:sr-only"> un job board</span>
              </span>
            </Button>
          )
        }
      >
        {isLoading ? (
          <div className="flex flex-col gap-3 pb-1">
            <Skeleton className="h-12" />
            <Skeleton className="h-12" />
          </div>
        ) : isError ? (
          <LoadError title="Vos job boards ne se chargent pas" onRetry={retry} isRetrying={isFetching}>
            Ils restent enregistrés. Réessayez dans un instant.
          </LoadError>
        ) : (
          <div className="flex flex-col gap-4 pb-1">
            <div className="flex flex-wrap gap-3">
              <InputGroup className="min-w-44 flex-1 max-sm:basis-full">
                <InputGroupAddon>
                  <Search aria-hidden="true" />
                </InputGroupAddon>
                <InputGroupInput
                  type="search"
                  aria-label="Rechercher un job board"
                  placeholder="Rechercher"
                  autoComplete="off"
                  maxLength={100}
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </InputGroup>
              {/* A fixed id: the generated one can differ between the server and the browser. */}
              <Select id="job-boards-sort" items={SORT_OPTIONS} value={sort} onValueChange={(value) => value && setSort(value)}>
                <SelectTrigger aria-label="Trier" className="w-auto max-sm:flex-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SORT_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {jobBoards.length === 0 ? (
              <p role="status" className="text-muted-foreground">
                {isSearching ? "Aucun job board ne correspond." : "Aucun job board pour le moment."}
              </p>
            ) : (
              <div className="flex flex-col">
              <JobBoardsSelectionBar
                count={selection.selected.length}
                isSaving={favorite.isPending}
                onFavorite={() =>
                  favorite.mutate(
                    { boards: selection.selected, is_favorite: true },
                    { onSuccess: () => selection.toggleAll(false) },
                  )
                }
                onDelete={() => setDeleted(selection.selected)}
              />
              <label className="flex cursor-pointer items-center gap-3 border-b py-3 text-sm font-bold text-muted-foreground">
                <Checkbox
                  checked={selection.isAll}
                  indeterminate={!selection.isAll && selection.selected.length > 0}
                  onCheckedChange={selection.toggleAll}
                />
                Tout sélectionner sur la page
              </label>
              <ul className="divide-y">
                {jobBoards.map((board) => (
                  <li key={board.id} className={cn("flex items-center gap-3 py-2.5", selection.has(board.id) && "bg-muted/50")}>
                    <Checkbox
                      aria-label={`Sélectionner ${board.name}`}
                      checked={selection.has(board.id)}
                      onCheckedChange={(checked) => selection.toggle(board.id, checked)}
                    />
                    {/* No room for it on a phone, beside the box and the three buttons. */}
                    <JobBoardLogo name={board.name} logo={board.logo} className="max-sm:hidden" />
                    <div className="min-w-0 flex-1">
                      <p className="font-bold wrap-anywhere">{board.name}</p>
                      {board.description && (
                        <p className="text-sm wrap-anywhere text-muted-foreground">{board.description}</p>
                      )}
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Favori : ${board.name}`}
                        aria-pressed={board.is_favorite}
                        onClick={() => favorite.mutate({ boards: [board], is_favorite: !board.is_favorite })}
                      >
                        <Star aria-hidden="true" className={cn(board.is_favorite && "fill-primary text-primary")} />
                      </Button>
                      <Button variant="ghost" size="icon-sm" aria-label={`Modifier ${board.name}`} onClick={() => setEdited(board)}>
                        <Pencil aria-hidden="true" />
                      </Button>
                      <Button variant="ghost" size="icon-sm" aria-label={`Supprimer ${board.name}`} onClick={() => setDeleted([board])}>
                        <Trash2 aria-hidden="true" />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
              </div>
            )}
            {result && result.pages > 1 && (
              <nav aria-label="Pages des job boards" className="flex items-center justify-between gap-3">
                <Button
                  variant="outline"
                  size="icon-sm"
                  aria-label="Page précédente"
                  disabled={result.page <= 1}
                  focusableWhenDisabled
                  onClick={() => setPage(result.page - 1)}
                >
                  <ChevronLeft aria-hidden="true" />
                </Button>
                <p aria-live="polite" className="text-sm text-muted-foreground tabular-nums">
                  Page {result.page} sur {result.pages}
                </p>
                <Button
                  variant="outline"
                  size="icon-sm"
                  aria-label="Page suivante"
                  disabled={result.page >= result.pages}
                  focusableWhenDisabled
                  onClick={() => setPage(result.page + 1)}
                >
                  <ChevronRight aria-hidden="true" />
                </Button>
              </nav>
            )}
          </div>
        )}
      </SettingsCard>

      {edited !== undefined && <JobBoardFormModal board={edited} onClose={() => setEdited(undefined)} />}
      {deleted && <DeleteJobBoardsModal boards={deleted} onClose={() => setDeleted(undefined)} />}
    </div>
  )
}
