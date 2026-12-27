"use client"

import type { CandidatureSummary } from "@/types"
import { useCandidaturesTable } from "../../_hooks/useCandidaturesTable"
import { CandidaturesTableHeader } from "./CandidaturesTableHeader"
import { CandidaturesTableRow } from "./CandidaturesTableRow"
import { CandidaturesTableSkeleton } from "./CandidaturesTableSkeleton"
import { CandidaturesEmptyState } from "./CandidaturesEmptyState"
import { CandidaturesPagination } from "./CandidaturesPagination"

interface CandidaturesTableProps {
  items: CandidatureSummary[]
  isLoading: boolean
  page: number
  total: number
  onPageChange: (page: number) => void
  onDelete: (id: string) => void
  onView: (id: string) => void
  onEdit: (id: string) => void
  onAnalyse: (id: string) => void
}

export function CandidaturesTable({
  items,
  isLoading,
  page,
  total,
  onPageChange,
  onDelete,
  onView,
  onEdit,
  onAnalyse,
}: CandidaturesTableProps) {
  const table = useCandidaturesTable({
    data: items,
    total,
    page,
    onPageChange,
    onDelete,
    onView,
    onEdit,
    onAnalyse,
  })

  return (
    <div
      className="flex flex-col overflow-hidden rounded-[14px] border shadow-[var(--shadow-card)]"
      style={{ borderColor: "var(--color-border)", background: "white" }}
    >
      {/*
        The min-width keeps the columns readable on a narrow screen, where this
        area scrolls sideways instead of clipping them. The pagination stays
        out of it, always in view.
      */}
      <div className="overflow-x-auto">
        <div className="min-w-[1100px]">
          <CandidaturesTableHeader headerGroups={table.getHeaderGroups()} />

          {isLoading ? (
            <CandidaturesTableSkeleton />
          ) : items.length === 0 ? (
            <CandidaturesEmptyState />
          ) : (
            items.map((item, i) => (
              <CandidaturesTableRow
                key={item.id}
                item={item}
                index={i}
                onDelete={onDelete}
                onView={onView}
                onEdit={onEdit}
                onAnalyse={onAnalyse}
              />
            ))
          )}
        </div>
      </div>

      <CandidaturesPagination table={table} total={total} />
    </div>
  )
}
