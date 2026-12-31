import type { ApplicationStats } from "@/api/stats.api"
import type { GoalQuery, ScoresQuery } from "../_types"
import { DistributionCards } from "./cards/DistributionCards"
import { FunnelCard } from "./cards/FunnelCard"
import { OverviewCard } from "./cards/OverviewCard"
import { PaceCard } from "./cards/PaceCard"
import { ScoreCard } from "./cards/ScoreCard"

interface DashboardViewProps {
  applications: ApplicationStats
  scores: ScoresQuery
  goal: GoalQuery
}

export function DashboardView({ applications, scores, goal }: DashboardViewProps) {
  return (
    <div className="grid grid-cols-1 gap-4 *:min-w-0 md:grid-cols-2 lg:grid-cols-6">
      <OverviewCard applications={applications} scores={scores} goal={goal} className="arrive col-span-full" />
      <ScoreCard query={scores} target={goal.data?.score_target ?? null} className="arrive rang-1 md:col-span-full lg:col-span-3" />
      <PaceCard stats={applications} goal={goal.data ?? null} className="arrive rang-2 md:col-span-full lg:col-span-3" />
      <FunnelCard stats={applications} className="arrive rang-3 col-span-full" />
      <DistributionCards stats={applications} />
    </div>
  )
}
