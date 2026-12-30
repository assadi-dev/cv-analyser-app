import { Check, Circle } from "lucide-react"
import { STEPS } from "@/app/(dashboard)/analyser/_lib/analyse-steps"
import { RingSpinner } from "@/components/loading-ui/ring-spinner"
import { cn } from "@/lib/utils"
import { EXAMPLE } from "../../../_lib/example"
import { analysisAt } from "../../../_lib/example-timeline"
import { DemandPill } from "../DemandPill"
import { FilmBar } from "../FilmBar"
import { SceneLayer, type SceneProps } from "../SceneLayer"

export function AnalysisScene({ time }: SceneProps) {
  const { done, percent, checks } = analysisAt(time)
  return (
    <SceneLayer id="analysis" time={time}>
      <div className="flex min-h-0 flex-1 flex-col px-6">
        <p className="mb-2 flex justify-between gap-4 font-heading text-2xl leading-snug font-bold">
          <span>{(STEPS[done] ?? STEPS.at(-1)!).label}</span>
          <span className="whitespace-nowrap tabular-nums">{Math.round(percent)} %</span>
        </p>
        <FilmBar ratio={percent / 100} className="shrink-0" />
        <ol className="flex flex-1 flex-col justify-evenly py-1">
          {STEPS.map(({ id, label }, index) => (
            <li key={id} className={cn("flex items-center gap-2.5", index > done && "text-muted-foreground")}>
              <span className="relative size-6">
                {index > done && <Circle className="size-6 text-input" />}
                {index === done && (
                  <span className="block" style={{ rotate: `${time * 360}deg` }}>
                    <RingSpinner className="size-6 animate-none text-primary" />
                  </span>
                )}
                <span
                  className="absolute inset-0 flex items-center justify-center rounded-full bg-primary text-primary-foreground"
                  style={{ transform: `scale(${checks[index]})` }}
                >
                  <Check className="size-3.5" strokeWidth={3} />
                </span>
              </span>
              {label}
            </li>
          ))}
        </ol>
      </div>
      <div className="border-t bg-muted/50 px-6 pt-2 pb-3">
        <p className="text-sm text-muted-foreground">Trouvé dans votre CV</p>
        {/* Their places only: ResultScene shows them, and takes them away. */}
        <div className="invisible mt-1 flex flex-wrap gap-2">
          {EXAMPLE.requirements.map(({ label, covered }, index) =>
            covered && <DemandPill key={label} anchor={`found-${index}`} label={label} covered className="text-[12px]" />,
          )}
        </div>
      </div>
    </SceneLayer>
  )
}
