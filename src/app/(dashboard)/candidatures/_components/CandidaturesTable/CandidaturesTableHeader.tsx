import { flexRender, type HeaderGroup } from "@tanstack/react-table"
import { cn } from "@/lib/utils"
import type { CandidatureSummary } from "@/types"

/** The last column holds five actions and their gaps: 28px each, 44px under the finger. */
export const TABLE_GRID =
  "grid grid-cols-[220px_1fr_110px_110px_120px_140px_190px] doigt:grid-cols-[220px_1fr_80px_80px_120px_140px_250px]"

interface CandidaturesTableHeaderProps {
  headerGroups: HeaderGroup<CandidatureSummary>[]
}

export function CandidaturesTableHeader({ headerGroups }: CandidaturesTableHeaderProps) {
  return (
    <>
      {headerGroups.map((headerGroup) => (
        <div
          key={headerGroup.id}
          className={cn(TABLE_GRID, "sticky top-0 z-10 text-[11px] font-bold tracking-wide h-11 px-5 items-center border-b")}
          style={{
            borderColor: "var(--color-border)",
            background: "var(--color-surface-muted)",
            color: "var(--color-text-subtle)",
          }}
        >
          {headerGroup.headers.map((header) => (
            <div key={header.id}>
              {header.isPlaceholder
                ? null
                : flexRender(header.column.columnDef.header, header.getContext())}
            </div>
          ))}
        </div>
      ))}
    </>
  )
}
