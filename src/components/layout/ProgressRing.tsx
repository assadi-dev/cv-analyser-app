import { Zap } from "lucide-react"

const RADIUS = 13
const LENGTH = 2 * Math.PI * RADIUS

/** A ring that fills up around the bolt of the analysis. */
export function ProgressRing({ progress }: { progress: number }) {
  return (
    <span aria-hidden="true" className="relative flex size-7.5 items-center justify-center text-primary">
      <svg viewBox="0 0 30 30" fill="none" strokeWidth={3.5} className="absolute inset-0 size-full -rotate-90">
        <circle cx={15} cy={15} r={RADIUS} className="stroke-border" />
        {progress > 0 && (
          <circle
            cx={15}
            cy={15}
            r={RADIUS}
            strokeLinecap="round"
            strokeDasharray={`${(LENGTH * progress) / 100} ${LENGTH}`}
            className="stroke-primary transition-[stroke-dasharray] duration-600 ease-out"
          />
        )}
      </svg>
      <Zap className="size-3.25 animate-bolt fill-current" />
    </span>
  )
}
