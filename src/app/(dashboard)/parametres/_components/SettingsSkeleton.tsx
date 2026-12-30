import { Card } from "@/components/ui/Card"
import { Skeleton } from "@/components/ui/skeleton"

export function SettingsSkeleton() {
  return (
    <div aria-busy="true">
      <p role="status" className="sr-only">Chargement de vos paramètres</p>
      <Card className="flex flex-col gap-5">
        <Skeleton className="h-8 w-40 rounded-lg" />
        <div className="flex items-center gap-4">
          <Skeleton className="size-16 shrink-0 rounded-[20px]" />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-4 w-52 max-w-full" />
          </div>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          {["prénom", "nom", "titre"].map((field) => (
            <div key={field} className="flex flex-col gap-2.5 last:col-span-full">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-11 rounded-[15px]" />
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
