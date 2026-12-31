import { CalendarCheck, FilePenLine, Gauge, Globe, MapPin, MessagesSquare, Route, Send, TrendingUp } from "lucide-react"
import { Card } from "@/components/ui/Card"
import { Skeleton } from "@/components/ui/skeleton"
import { AnalyseLink } from "./AnalyseLink"
import { SectionCard } from "@/components/layout/SectionCard"

const FIGURES = [
  { icon: Send, label: "Envoyées" },
  { icon: MessagesSquare, label: "Entretiens" },
  { icon: Gauge, label: "Score moyen" },
]
const DISTRIBUTIONS = [
  { icon: MapPin, title: "Zone géographique" },
  { icon: Globe, title: "Job board" },
  { icon: FilePenLine, title: "Type de contrat" },
]
const ROW_WIDTHS = ["w-11/12", "w-8/12", "w-7/12", "w-5/12", "w-5/12"]

/** Only the data is missing: the titles and the main action are there at once. */
export function DashboardSkeleton() {
  return (
    <div aria-busy="true" className="grid grid-cols-1 gap-4 *:min-w-0 md:grid-cols-2 lg:grid-cols-6">
      <Card padding="sm" className="arrive col-span-full grid gap-6 md:p-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:gap-8">
        <div className="flex flex-col justify-between gap-6">
          <div className="flex flex-col gap-3">
            <h1 className="sr-only">Dashboard</h1>
            <p role="status" className="sr-only">Chargement du dashboard</p>
            <Skeleton className="h-9 w-4/5 max-w-sm rounded-lg" />
            <Skeleton className="h-5 w-full max-w-lg" />
          </div>
          <div className="grid grid-cols-3 gap-2 text-sm sm:gap-3">
            {FIGURES.map(({ icon: Icon, label }) => (
              <div key={label} className="flex flex-col items-start gap-1.5 rounded-xl border p-3 sm:gap-3 sm:p-4">
                <span className="flex items-center gap-2">
                  <Icon className="size-4.5 text-primary max-sm:hidden" aria-hidden="true" />
                  {label}
                </span>
                <Skeleton className="h-9 w-14 rounded-lg sm:h-12 sm:w-16" />
                <Skeleton className="h-5 w-4/5 max-sm:hidden" />
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-4 rounded-xl bg-muted p-5">
          <Skeleton className="h-7 w-2/5 rounded-lg" />
          <Skeleton className="h-5 w-4/5" />
          <div className="flex gap-2.5">
            {[1, 2, 3, 4].map((circle) => <Skeleton key={circle} className="size-11 rounded-full" />)}
          </div>
          <Skeleton className="h-5 w-3/5" />
          <AnalyseLink className="mt-auto w-full" />
        </div>
      </Card>

      <SectionCard icon={TrendingUp} title="Évolution du score" description={<Skeleton className="h-5 w-48" />} className="arrive rang-1 md:col-span-full lg:col-span-3">
        <div className="flex flex-col gap-5">
          <Skeleton className="h-11 rounded-[14px]" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
      </SectionCard>
      <SectionCard icon={CalendarCheck} title="Rythme" description={<Skeleton className="h-5 w-48" />} className="arrive rang-2 md:col-span-full lg:col-span-3">
        {/* All the same height: uneven bars would look like a result. */}
        <div className="grid min-h-44 flex-1 grid-cols-8 items-end gap-3 border-b px-1">
          {Array.from({ length: 8 }, (_, bar) => <Skeleton key={bar} className="mx-auto h-1/2 w-full max-w-9 rounded-b-none" />)}
        </div>
      </SectionCard>
      <SectionCard icon={Route} title="Parcours" description={<Skeleton className="h-5 w-64" />} footer={<Skeleton className="h-5 w-56" />} className="arrive rang-3 col-span-full">
        <div className="grid gap-5 md:grid-cols-3">
          {[1, 2, 3].map((step) => (
            <div key={step} className="flex flex-col gap-3">
              <Skeleton className="h-6 w-2/3" />
              <Skeleton className="h-3 rounded-full" />
            </div>
          ))}
        </div>
      </SectionCard>
      {DISTRIBUTIONS.map(({ icon, title }) => (
        <SectionCard key={title} icon={icon} title={title} description={<Skeleton className="h-5 w-48" />} footer={<Skeleton className="h-5 w-32" />} className="arrive rang-4 last:md:col-span-full lg:col-span-2 last:lg:col-span-2">
          <div className="flex flex-col gap-3">
            {ROW_WIDTHS.map((width, row) => <Skeleton key={row} className={`h-5 ${width}`} />)}
          </div>
        </SectionCard>
      ))}
    </div>
  )
}
