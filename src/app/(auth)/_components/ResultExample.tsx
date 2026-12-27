import { Check, Lightbulb } from "lucide-react"
import { Badge } from "@/components/ui/Badge"
import { Card } from "@/components/ui/Card"
import { cn } from "@/lib/utils"

const REQUIREMENTS = [
  { label: "Python", covered: true },
  { label: "FastAPI", covered: true },
  { label: "PostgreSQL", covered: true },
  { label: "Docker", covered: true },
  { label: "Tests", covered: true },
  { label: "Airflow", covered: false },
  { label: "Kubernetes", covered: false },
  { label: "Kafka", covered: false },
]

/** What an analysis looks like. Desktop only: on a phone the form comes first. */
export function ResultExample() {
  return (
    <aside aria-labelledby="exemple" className="flex max-w-[36rem] flex-col gap-7 max-lg:hidden">
      <h2 id="exemple" className="text-4xl leading-[1.15] font-bold text-balance xl:text-5xl xl:leading-[1.12]">
        Voyez ce qu&apos;il manque à votre CV avant de l&apos;envoyer
      </h2>
      <Card padding="lg" className="flex flex-col gap-5 rounded-[22px]">
        <div className="flex items-start justify-between gap-6">
          <div>
            <Badge variant="purple" className="mb-2">Exemple</Badge>
            <p className="font-heading text-2xl leading-snug font-bold">5 demandes sur 8 couvertes</p>
            <p className="text-muted-foreground">Développeur backend Python, Nantes</p>
          </div>
          <p className="text-right">
            <b className="block font-heading text-6xl leading-none font-bold tabular-nums">78</b>
            <span className="text-sm text-muted-foreground">sur 100</span>
          </p>
        </div>
        <ul className="flex flex-wrap gap-2" aria-label="Demandes de l'offre">
          {REQUIREMENTS.map(({ label, covered }) => (
            <li
              key={label}
              className={cn(
                "flex h-9 items-center gap-2 rounded-full pr-3.5 pl-2 text-[15px] font-bold",
                covered ? "bg-secondary text-secondary-foreground" : "bg-warning-light text-warning-text",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-5 items-center justify-center rounded-full",
                  covered ? "bg-primary text-primary-foreground" : "border-2 border-dashed border-warning-text/60",
                )}
              >
                {covered && <Check className="size-3" strokeWidth={3.5} />}
              </span>
              {label}
              <span className="sr-only">{covered ? ", dans le CV" : ", à ajouter"}</span>
            </li>
          ))}
        </ul>
        <div className="flex items-start gap-3 rounded-[18px] bg-muted p-4">
          <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-[12px] bg-card text-primary">
            <Lightbulb className="size-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-bold">Précisez l&apos;orchestration</p>
            <p className="text-pretty text-muted-foreground">
              Vous citez cron pour vos traitements de nuit. Si vous avez utilisé Airflow, nommez-le.
            </p>
          </div>
        </div>
      </Card>
    </aside>
  )
}
