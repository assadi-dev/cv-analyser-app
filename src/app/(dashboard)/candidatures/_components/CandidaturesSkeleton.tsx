import { Card } from "@/components/ui/Card"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import type { CandidaturesView } from "../_hooks/useCandidaturesParams"
import { STATUSES } from "../_lib/statuses"
import { ColumnTitle, columnsGrid, columnSurface } from "./board/ColumnTitle"

const TABS = ["w-26", "w-29", "w-28", "w-29", "w-29", "w-27"]
const ROWS = ["w-3/5", "w-1/2", "w-2/3", "w-1/2", "w-3/5", "w-1/2", "w-3/5", "w-2/5"]
const COLUMN_CARDS = [3, 2, 1, 3, 2]

/** Holds the place of the candidatures, in the shape they will have. */
export function CandidaturesSkeleton({ view }: { view: CandidaturesView }) {
  return (
    <div aria-busy="true">
      <p role="status" className="sr-only">Chargement de vos candidatures</p>
      {view === "list" ? <ListSkeleton /> : <BoardSkeleton />}
    </div>
  )
}

function ListSkeleton() {
  return (
    <Card className="overflow-hidden p-0">
      <div className="flex gap-2 overflow-hidden border-b p-3">
        {TABS.map((width, index) => <Skeleton key={index} className={cn("h-10 shrink-0 rounded-[10px]", width)} />)}
      </div>
      <ul className="flex flex-col divide-y">
        {ROWS.map((width, index) => (
          <li key={index} className="flex items-center gap-3 px-4 py-3.5 md:px-5">
            <Skeleton className="size-10 shrink-0 rounded-[13px]" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className={cn("h-4.5 max-w-60", width)} />
              <Skeleton className="h-3.5 w-1/3 max-w-36" />
            </div>
            <Skeleton className="h-4.5 max-w-44 flex-1 max-md:hidden" />
            <Skeleton className="h-6 w-10 max-sm:hidden" />
            <Skeleton className="h-9 w-28 rounded-full" />
          </li>
        ))}
      </ul>
    </Card>
  )
}

function BoardSkeleton() {
  return (
    <div className={cn(columnsGrid, "overflow-hidden")}>
      {STATUSES.map((status, column) => (
        <section key={status.value} aria-label={status.label} className={cn(columnSurface, status.surface)}>
          <ColumnTitle status={status} />
          {Array.from({ length: COLUMN_CARDS[column] ?? 2 }, (_, index) => (
            <div key={index} className="flex flex-col gap-2.5 rounded-[14px] border bg-card p-3">
              <Skeleton className="h-4.5 w-3/5" />
              <Skeleton className="h-3.5 w-4/5" />
              <Skeleton className="mt-1 h-6 w-16 rounded-full" />
            </div>
          ))}
        </section>
      ))}
    </div>
  )
}
