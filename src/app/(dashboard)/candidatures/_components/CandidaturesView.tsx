"use client"

import { useState } from "react"
import ModalPresence from "@/components/motion/ModalPresence"
import ViewSwitch from "@/components/motion/ViewSwitch"
import { Card } from "@/components/ui/Card"
import type { CandidaturesParams } from "../_hooks/useCandidaturesParams"
import { useFocusNextRow } from "../_hooks/useFocusNextRow"
import { useMoveCandidature } from "../_hooks/useMoveCandidature"
import { allCards, orderOf, type BoardColumns } from "../_lib/board"
import { filterCards, sortCards } from "../_lib/filter-cards"
import { STATUS_VALUES } from "../_lib/statuses"
import type { BoardCard, CandidatureStatus } from "@/types"
import { Board } from "./board/Board"
import { CandidatureList } from "./list/CandidatureList"
import { DeleteCandidaturesModal } from "./modals/DeleteCandidaturesModal"
import { EditFromListModal } from "./modals/EditFromListModal"
import { StatusTabs } from "./list/StatusTabs"
import { NoMatch } from "./NoMatch"
import { CandidaturePanel } from "./sheet/CandidaturePanel"

interface CandidaturesViewProps {
  columns: BoardColumns
  params: CandidaturesParams
}

/** The same candidatures, as a list or as a board, the sheet of the one opened, and the modals of the list. */
export function CandidaturesView({ columns, params }: CandidaturesViewProps) {
  const { view, search, contract, status, sort, openId } = params
  const move = useMoveCandidature()

  const [editedId, setEditedId] = useState<string | null>(null)
  const [toDelete, setToDelete] = useState<BoardCard[] | null>(null)

  const all = allCards(columns)
  const edited = all.find((card) => card.id === editedId)
  const matching = filterCards(all, { search, contract })

  const opened = all.find((card) => card.id === openId)
  // Kept while the sheet slides away, even when the candidature was just deleted.
  const [lastOpened, setLastOpened] = useState(opened)
  if (opened && opened !== lastOpened) setLastOpened(opened)
  const panelCard = opened ?? lastOpened

  const toEndOf = (to: CandidatureStatus) => ({ status: to, before_id: null, after_id: null })
  const changeStatus = (id: string, to: CandidatureStatus) => move(id, toEndOf(to))

  function clearFilters() {
    params.clearFilters()
    // The button goes away with the message.
    document.getElementById("candidatures-search")?.focus()
  }

  const listed = sortCards(status ? matching.filter((card) => card.status === status) : matching, sort)
  const watchRow = useFocusNextRow(listed)
  const visible = Object.fromEntries(
    STATUS_VALUES.map((value) => [value, filterCards(columns[value] ?? [], { search, contract })]),
  ) as BoardColumns

  return (
    <>
      <ViewSwitch view={view}>
        {view === "list" ? (
          <Card className="overflow-hidden p-0">
            <StatusTabs cards={matching} status={status} onChange={params.setStatus} />
            {listed.length > 0 ? (
              // Another filter: back to the first ten.
              <CandidatureList
                key={`${search}|${contract}|${status}`}
                cards={listed}
                onOpen={params.openCard}
                onEdit={(card) => setEditedId(card.id)}
                onDelete={setToDelete}
                onStatusChange={(id, to) => {
                  if (status) watchRow(id)
                  changeStatus(id, to)
                }}
              />
            ) : (
              <NoMatch onClear={clearFilters} />
            )}
          </Card>
        ) : matching.length > 0 ? (
          <Board columns={visible} order={orderOf(columns)} onOpen={params.openCard} move={move} />
        ) : (
          <Card className="p-0"><NoMatch onClear={clearFilters} /></Card>
        )}
      </ViewSwitch>

      <ModalPresence>
        {edited && <EditFromListModal key={edited.id} card={edited} onClose={() => setEditedId(null)} />}
      </ModalPresence>
      <ModalPresence>
        {toDelete && <DeleteCandidaturesModal cards={toDelete} onClose={() => setToDelete(null)} />}
      </ModalPresence>

      {panelCard && (
        <CandidaturePanel
          key={panelCard.id}
          card={panelCard}
          isOpen={Boolean(opened)}
          onClose={() => params.openCard(null)}
          onClosed={() => setLastOpened(undefined)}
          onStatusChange={(to) => changeStatus(panelCard.id, to)}
        />
      )}
    </>
  )
}
