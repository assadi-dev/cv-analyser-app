import type { CSSProperties } from "react"
import { Award, CircleAlert, Lightbulb, Sparkles, type LucideIcon } from "lucide-react"
import { SectionCard } from "@/components/layout/SectionCard"
import { Badge } from "@/components/ui/Badge"
import { counted } from "@/lib/plural"
import { cn } from "@/lib/utils"
import type { Recommendation, RecommendationType } from "@/types"
import { withoutMarks } from "../../_lib/markdown-text"
import { AdviceText } from "./AdviceText"

const LOOKS: Record<RecommendationType, { icon: LucideIcon; tile: string }> = {
  warning: { icon: CircleAlert, tile: "bg-warning-light text-warning-text" },
  success: { icon: Award, tile: "bg-secondary text-secondary-foreground" },
  info: { icon: Lightbulb, tile: "bg-secondary text-secondary-foreground" },
}

interface RecommendationsCardProps {
  recommendations: Recommendation[]
  className?: string
}

export function RecommendationsCard({ recommendations, className }: RecommendationsCardProps) {
  return (
    <SectionCard
      icon={Sparkles}
      title="Recommandations IA"
      aside={<Badge className="border bg-card text-foreground">{counted(recommendations.length, "conseil")}</Badge>}
      className={className}
    >
      <ul className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
        {recommendations.map(({ type, title, description }, index) => {
          // The type comes from a model: it can be anything.
          const { icon: Icon, tile } = LOOKS[type] ?? LOOKS.info
          return (
            <li key={title} className="monte flex items-start gap-3 [--pas:60ms]" style={{ "--rang": index } as CSSProperties}>
              <span aria-hidden="true" className={cn("flex size-9 shrink-0 items-center justify-center rounded-lg", tile)}>
                <Icon className="size-4.5" />
              </span>
              <div className="flex min-w-0 flex-col gap-1">
                <h3 className="font-sans text-base leading-snug font-bold">{withoutMarks(title)}</h3>
                <AdviceText content={description} className="text-muted-foreground" />
              </div>
            </li>
          )
        })}
      </ul>
    </SectionCard>
  )
}
