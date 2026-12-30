import type { CreateTypes, Options } from "canvas-confetti"
import { logError } from "@/lib/logger"

/** The example of the sign-in pages draws its own confetti, in the same colours. */
export const VIOLET = ["#7C3AED", "#A78BFA", "#C4B5FD", "#FBBF24", "#F9A8D4"]
export const GREEN = ["#10B981", "#6EE7B7", "#7C3AED", "#C4B5FD", "#FBBF24", "#F9A8D4"]

const COMMON: Options = { ticks: 180, zIndex: 60, disableForReducedMotion: true }

/** What has just come on screen finds its place first. */
const SETTLING = 150

let confetti: CreateTypes | null = null

/** Only fetched by who gets that far. */
export async function loadConfetti(): Promise<CreateTypes> {
  confetti ??= (await import("canvas-confetti")).default as CreateTypes
  return confetti
}

export const shootConfetti = (shoot: CreateTypes, options: Options) => void shoot({ ...COMMON, ...options })

export const clearConfetti = () => confetti?.reset()

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/** From the middle of an element, looked for at the last moment: nothing happens if it is gone by then. */
export async function throwConfettiFrom(find: () => Element | null, options: Options): Promise<void> {
  try {
    const shoot = await loadConfetti()
    await new Promise((resolve) => setTimeout(resolve, SETTLING))
    const box = find()?.getBoundingClientRect()
    if (!box) return
    const origin = {
      x: clamp((box.left + box.width / 2) / window.innerWidth, 0, 1),
      y: clamp((box.top + box.height / 2) / window.innerHeight, 0, 0.9),
    }
    shootConfetti(shoot, { colors: VIOLET, ...options, origin })
  } catch (error) {
    logError(error, "confetti")
  }
}
