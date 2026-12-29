import { random } from "remotion"
import { GREEN, VIOLET } from "@/app/(dashboard)/candidatures/_lib/confetti-colors"
import { progress } from "./example-timeline"

/** Where a burst starts: the column that gets the card, or a side of the film. */
export type ConfettiOrigin = "column" | "left" | "right"

interface Burst {
  from: ConfettiOrigin
  /** In seconds, after the first one. */
  delay: number
  count: number
  /** In degrees: 90 goes straight up. */
  angle: number
  spread: number
  speed: number
  colors: readonly string[]
}

/** The bursts of the board, in the size of the card. Speeds are in pixels per tick of 1/60 s. */
const BURSTS = {
  interview: [{ from: "column", delay: 0, count: 70, angle: 90, spread: 85, speed: 21, colors: VIOLET }],
  accepted: [
    { from: "column", delay: 0, count: 70, angle: 90, spread: 95, speed: 23, colors: GREEN },
    { from: "left", delay: 0.2, count: 45, angle: 62, spread: 55, speed: 33, colors: GREEN },
    { from: "right", delay: 0.4, count: 45, angle: 118, spread: 55, speed: 33, colors: GREEN },
  ],
} satisfies Record<string, Burst[]>

export type Celebration = keyof typeof BURSTS

const DECAY = 0.9
const GRAVITY = 1.7

/** How long a piece can be seen, in seconds. */
export const CONFETTI_LIFE = 2.4

function piecesOf(burst: Burst, seed: string) {
  return Array.from({ length: burst.count }, (_, index) => {
    const pick = (what: string) => random(`${seed}-${what}-${index}`)
    return {
      from: burst.from,
      delay: burst.delay,
      angle: (-(burst.angle + (pick("angle") - 0.5) * burst.spread) * Math.PI) / 180,
      speed: burst.speed * (0.4 + pick("speed")),
      fall: GRAVITY * (0.75 + pick("fall") * 0.5),
      sway: pick("sway") * Math.PI * 2,
      spin: (pick("spin") - 0.5) * 14,
      size: 5 + pick("size") * 4,
      color: burst.colors[index % burst.colors.length]!,
      isRound: index % 3 === 0,
    }
  })
}

const PIECES = {
  interview: BURSTS.interview.flatMap((burst, index) => piecesOf(burst, `interview-${index}`)),
  accepted: BURSTS.accepted.flatMap((burst, index) => piecesOf(burst, `accepted-${index}`)),
}

/**
 * Where each piece is, `age` seconds after the first burst, from its origin.
 * canvas-confetti adds each tick to the last one; summed up here, so that any
 * moment can be drawn without those before it.
 */
export function confettiAt(age: number, celebration: Celebration) {
  return PIECES[celebration].flatMap(({ from, delay, angle, speed, fall, sway, spin, size, color, isRound }) => {
    const own = age - delay
    if (own <= 0 || own >= CONFETTI_LIFE) return []
    const ticks = own * 60
    const thrown = (1 - DECAY ** ticks) / (1 - DECAY)
    return {
      from,
      x: Math.cos(angle) * speed * thrown + Math.sin(sway + own * 5) * 5,
      y: Math.sin(angle) * speed * thrown + fall * ticks,
      rotation: (sway + spin * own) * (180 / Math.PI),
      /** Seen from the side now and then, as paper that turns over. */
      flip: Math.cos(sway + own * 9),
      opacity: 1 - progress(own, CONFETTI_LIFE * 0.55, CONFETTI_LIFE),
      size,
      color,
      isRound,
    }
  })
}
