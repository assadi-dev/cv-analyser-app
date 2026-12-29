import { Check, type LucideIcon } from "lucide-react"
import { EASE, mix, progress } from "../../_lib/example-timeline"

interface DroppedDocumentProps {
  time: number
  /** When it falls into place. */
  at: number
  icon: LucideIcon
  /** The empty place. */
  label: string
  title: string
  detail: string
}

export function DroppedDocument({ time, at, icon: Icon, label, title, detail }: DroppedDocumentProps) {
  const fall = progress(time, at, at + 0.5)
  const opacity = progress(time, at, at + 0.2)
  return (
    <div className="relative flex items-center justify-center rounded-[15px] border-2 border-dashed border-contour bg-muted font-bold text-muted-foreground">
      <span style={{ opacity: 1 - opacity }}>{label}</span>
      <div
        className="absolute -inset-0.5 flex flex-col justify-between gap-2 rounded-[15px] border-2 border-contour bg-card p-4 text-card-foreground shadow-[0_4px_0_var(--relief-doux)]"
        style={{ opacity, transform: `translateY(${mix(-34, 0, fall)}px) rotate(${mix(-4, 0, fall)}deg)` }}
      >
        <div className="flex items-center justify-between">
          <span className="flex size-10 items-center justify-center rounded-[12px] bg-secondary text-primary">
            <Icon className="size-5.5" />
          </span>
          <span
            className="flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground"
            style={{ transform: `scale(${progress(time, at + 0.45, at + 0.75, EASE.pop)})` }}
          >
            <Check className="size-3.5" strokeWidth={3} />
          </span>
        </div>
        <div className="leading-snug">
          <p className="font-bold">{title}</p>
          <p className="text-sm font-normal text-muted-foreground">{detail}</p>
        </div>
      </div>
    </div>
  )
}
