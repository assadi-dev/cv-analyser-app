import { cn } from "@/lib/utils"
import type { StatusConfig } from "../../_lib/statuses"

/** Shared with the loading screen: the columns do not move when the cards arrive. */
export const columnSurface = "flex min-h-64 snap-start flex-col gap-2.5 rounded-[18px] border-2 border-transparent p-2.5"

/** Five columns side by side on a wide screen; else they scroll, and the next one always shows a little. */
export const columnsGrid =
  "-mx-4 grid scroll-px-4 auto-cols-[82%] grid-flow-col items-start gap-3 px-4 pb-3 sm:auto-cols-[15.5rem] md:-mx-8 md:scroll-px-8 md:px-8 xl:mx-0 xl:auto-cols-[minmax(0,1fr)] xl:px-0"

export function ColumnTitle({ status, count }: { status: StatusConfig; count?: number }) {
  return (
    <h2 className="flex items-center gap-2 px-1.5 pt-1 text-lg leading-snug font-bold">
      <span aria-hidden="true" className={cn("size-2.5 rounded-full", status.dot)} />
      {status.label}
      {count !== undefined && <span className="ml-auto font-sans text-base text-text-secondary tabular-nums">{count}</span>}
    </h2>
  )
}
