import { SectionCard } from "@/components/layout/SectionCard"
import CountUp from "@/components/motion/CountUp"
import { Badge } from "@/components/ui/Badge"
import { MeterBar } from "@/components/ui/meter-bar"
import { ScoreValue } from "@/components/ui/score-value"
import type { Analyse } from "@/types"
import { offerTitle, verdictOf } from "../../_lib/verdict"

export function ScoreCard({ analyse }: { analyse: Analyse }) {
  const parts = [
    { label: "ATS", score: analyse.score_ats },
    { label: "Compétences", score: analyse.score_competences },
    { label: "Expérience", score: analyse.score_experience },
  ]
  return (
    <SectionCard
      title="Score du CV"
      description={<p className="line-clamp-2">{offerTitle(analyse.job_description)}</p>}
      aside={<Badge variant="purple">{verdictOf(analyse.score_global)}</Badge>}
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-8 lg:gap-6">
        <p data-score className="font-heading text-7xl leading-[.8] font-bold tabular-nums">
          <ScoreValue score={<CountUp value={analyse.score_global} />} />
        </p>
        <dl className="flex flex-1 flex-col gap-3">
          {parts.map(({ label, score }) => (
            <div key={label} className="flex flex-col gap-1.5">
              <div className="flex justify-between">
                <dt>{label}</dt>
                <dd className="font-bold tabular-nums"><CountUp value={score} /></dd>
              </div>
              {/* As long as the figure takes. */}
              <MeterBar ratio={score / 100} className="[--transition-duration-ample:var(--transition-duration-compte)]" />
            </div>
          ))}
        </dl>
      </div>
    </SectionCard>
  )
}
