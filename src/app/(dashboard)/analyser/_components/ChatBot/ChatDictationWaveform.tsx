"use client"

import { useRef } from "react"
import { cn } from "@/lib/utils"
import { useVoiceLevels } from "../../_hooks/useVoiceLevels"

interface ChatDictationWaveformProps {
  /**
   * The person is heard talking right now. Only used when the voice cannot be
   * measured, to tell talking from not talking.
   */
  speaking: boolean
}

// What the bars look like when the voice is measured: a dot at rest, stretching
// into a bar as its frequency band gets louder. `--level` (0 to 1) is set on
// each bar for every frame by the hook's callback, not through React.
const MEASURED_BAR = "w-1 rounded-full bg-[var(--color-primary)] h-[calc(0.25rem_+_var(--level,0)_*_1rem)]"

// What they look like when it cannot be measured: one class string per bar,
// written out whole so Tailwind finds them. A height for the shape at rest, and
// a negative delay so the bars never move together.
const FALLBACK_BARS = [
  "h-2 [animation-delay:-0.9s]",
  "h-4 [animation-delay:-0.6s]",
  "h-3 [animation-delay:-0.3s]",
  "h-4 [animation-delay:-0.75s]",
  "h-2 [animation-delay:-0.45s]",
] as const

/**
 * A small waveform beside the microphone while it listens. Each bar is one band
 * of the voice's frequencies, from low to high, and stands as tall as that band
 * is loud; they rest as dots in silence.
 *
 * Where the voice cannot be measured (see `useVoiceLevels`) the bars move on a
 * loop instead, squashed flat while nobody is heard talking and released while
 * someone is. The bars always play the loop and the group is squashed or
 * released around it, so the change is eased instead of freezing them mid-wave.
 * With reduced motion they keep the shape and only change height.
 */
export function ChatDictationWaveform({ speaking }: ChatDictationWaveformProps) {
  const barsRef = useRef<Array<HTMLSpanElement | null>>([])
  const { status } = useVoiceLevels({
    active: true,
    bands: FALLBACK_BARS.length,
    onLevels: (levels) => {
      levels.forEach((level, index) => barsRef.current[index]?.style.setProperty("--level", level.toFixed(3)))
    },
  })
  const measured = status !== "unavailable"

  return (
    <div role="status" data-speaking={speaking} data-mode={status} className="flex h-5 items-center">
      <span className="sr-only">Dictée en cours</span>
      <div
        aria-hidden="true"
        className={cn(
          "flex h-full items-center",
          measured
            ? "gap-1"
            : cn(
                "origin-center gap-0.5 transition-transform duration-300 motion-reduce:transition-none",
                speaking ? "scale-y-100" : "scale-y-25",
              ),
        )}
      >
        {FALLBACK_BARS.map((fallback, index) => (
          <span
            key={fallback}
            ref={(element) => {
              barsRef.current[index] = element
            }}
            className={
              measured
                ? MEASURED_BAR
                : cn("w-0.5 rounded-full bg-[var(--color-primary)] animate-dictation-wave motion-reduce:animate-none", fallback)
            }
          />
        ))}
      </div>
    </div>
  )
}
