import type { CSSProperties } from "react"
import { Lightbulb } from "lucide-react"
import { EXAMPLE } from "../../_lib/example"

export function ExampleAdvice({ style }: { style?: CSSProperties }) {
  return (
    <div className="flex items-start gap-3 rounded-[18px] bg-muted p-4" style={style}>
      <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-[12px] bg-card text-primary">
        <Lightbulb className="size-5" aria-hidden="true" />
      </span>
      <div>
        <p className="font-bold">{EXAMPLE.advice.title}</p>
        <p className="text-pretty text-muted-foreground">{EXAMPLE.advice.text}</p>
      </div>
    </div>
  )
}
