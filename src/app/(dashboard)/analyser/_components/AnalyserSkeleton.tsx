import { Sparkles } from "lucide-react"
import { SectionCard } from "@/components/layout/SectionCard"
import { Button } from "@/components/ui/Button"
import { Card } from "@/components/ui/Card"
import { Skeleton } from "@/components/ui/skeleton"

const PILLS = ["w-26", "w-28", "w-32", "w-26", "w-23", "w-27", "w-33", "w-24"]

/** The results without their data: only what depends on it is missing. */
export function AnalyserSkeleton({ onLeave }: { onLeave: () => void }) {
  return (
    <div aria-busy="true" className="grid grid-cols-1 gap-4 *:min-w-0 lg:grid-cols-12">
      <div className="arrive mb-1 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 lg:col-span-12">
        <div className="flex flex-1 flex-col gap-3">
          <h1 className="sr-only">Votre analyse</h1>
          <p role="status" className="sr-only">Chargement de l&apos;analyse</p>
          <Skeleton className="h-9 w-full max-w-md rounded-lg" />
          <Skeleton className="h-5 w-3/5 max-w-xs" />
        </div>
        <Button variant="outline" size="lg" className="max-sm:w-full" onClick={onLeave}>Analyser une autre offre</Button>
      </div>
      <div className="arrive rang-1 flex flex-col gap-4 lg:col-span-5">
        <SectionCard title="Score du CV" description={<Skeleton className="h-5 w-48" />}>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-8 lg:gap-6">
            <Skeleton className="h-20 w-24 rounded-xl" />
            <div className="flex flex-1 flex-col gap-4">
              {[1, 2, 3].map((part) => (
                <div key={part} className="flex flex-col gap-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-2 rounded-full" />
                </div>
              ))}
            </div>
          </div>
        </SectionCard>
        <SectionCard title="Les demandes de l'offre" className="flex-1">
          <div className="flex flex-wrap gap-2.5">
            {PILLS.map((width, pill) => <Skeleton key={pill} className={`h-10 rounded-full ${width}`} />)}
          </div>
        </SectionCard>
      </div>
      <div className="arrive rang-2 flex flex-col gap-4 lg:col-span-7">
        <Card padding="sm" className="flex min-h-54 flex-col gap-3">
          <Skeleton className="h-5 w-28" />
          <Skeleton className="h-7 w-3/5 rounded-lg" />
          <Skeleton className="mt-2 h-4" />
          <Skeleton className="h-4 w-4/5" />
        </Card>
        <SectionCard icon={Sparkles} title="Recommandations IA" className="flex-1">
          <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="flex gap-3">
                <Skeleton className="size-9 shrink-0 rounded-lg" />
                <div className="flex flex-1 flex-col gap-2">
                  <Skeleton className="h-5 w-4/5" />
                  <Skeleton className="h-4" />
                  <Skeleton className="h-4 w-3/5" />
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </div>
  )
}
