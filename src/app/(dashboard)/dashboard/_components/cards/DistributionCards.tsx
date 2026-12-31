import { FilePenLine, Globe, MapPin, type LucideIcon } from "lucide-react"
import type { ApplicationStats, Distribution } from "@/api/stats.api"
import { MeterBar } from "@/components/ui/meter-bar"
import { plural } from "@/lib/plural"
import { describeDistribution, type DistributionWords } from "../../_lib/distribution"
import { SectionCard } from "@/components/layout/SectionCard"

const LOCATION: DistributionWords = { noun: "lieu", nouns: "lieux", article: "un" }
const JOB_BOARD: DistributionWords = { noun: "job board", nouns: "job boards", article: "un" }
const CONTRACT: DistributionWords = {
  noun: "contrat",
  nouns: "contrats",
  article: "un",
  names: { CDI: "Le CDI", CDD: "Le CDD", Freelance: "Le freelance", Stage: "Le stage", Alternance: "L'alternance" },
}

/** Where the offers come from, and what they are. */
export function DistributionCards({ stats }: { stats: ApplicationStats }) {
  return (
    <>
      <DistributionCard icon={MapPin} title="Zone géographique" data={stats.locations} words={LOCATION} className="arrive rang-4 lg:col-span-2" />
      <DistributionCard icon={Globe} title="Job board" data={stats.platforms} words={JOB_BOARD} className="arrive rang-5 lg:col-span-2" />
      <DistributionCard icon={FilePenLine} title="Type de contrat" data={stats.contracts} words={CONTRACT} className="arrive rang-5 md:col-span-full lg:col-span-2" />
    </>
  )
}

interface DistributionCardProps {
  icon: LucideIcon
  title: string
  data: Distribution
  words: DistributionWords
  className?: string
}

function DistributionCard({ icon, title, data, words, className }: DistributionCardProps) {
  const { description, rows, footer } = describeDistribution(data, words)

  return (
    <SectionCard icon={icon} title={title} description={description} footer={footer} className={className}>
      <ul className="flex flex-col gap-3">
        {rows.map(({ label, count, ratio }) => (
          <li key={label} className="grid grid-cols-[minmax(0,9.5rem)_minmax(0,1fr)_auto] items-center gap-3 leading-snug">
            <span className="wrap-anywhere">{label}</span>
            <MeterBar ratio={ratio} />
            <span className="min-w-5 text-right font-bold tabular-nums">
              {count}
              <span className="sr-only"> {plural(count, "offre")}</span>
            </span>
          </li>
        ))}
      </ul>
    </SectionCard>
  )
}
