import { Skeleton } from "@/components/ui/skeleton"

export function CvListSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-5">
      <p role="status" className="sr-only">Chargement de vos CV</p>
      <div className="flex items-center gap-3 rounded-xl border p-4">
        <Skeleton className="size-11 shrink-0 rounded-[14px]" />
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <Skeleton className="h-5 w-48 max-w-full" />
          <Skeleton className="h-4 w-60 max-w-full" />
        </div>
      </div>
      <Skeleton className="h-48 rounded-[18px]" />
    </div>
  )
}
