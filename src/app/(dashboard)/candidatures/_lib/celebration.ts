import type { CreateTypes, Options } from "canvas-confetti"
import { useCandidatureSettingsStore } from "@/store/candidatureSettings.store"
import type { CandidatureStatus } from "@/types"

const SOUND = "/sons/candidature-acceptee.mp3"
const BURST_GAP = 260

const VIOLET = ["#7C3AED", "#A78BFA", "#C4B5FD", "#FBBF24", "#F9A8D4"]
const GREEN = ["#10B981", "#6EE7B7", "#7C3AED", "#C4B5FD", "#FBBF24", "#F9A8D4"]

let confetti: CreateTypes | null = null
let bursts: number[] = []
let sound: HTMLAudioElement | null = null
/** Raised by each start and stop: what was still loading then gives up. */
let run = 0

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/** The top of the column, kept inside the screen: on a phone it can be out of sight. */
function originOf(status: CandidatureStatus): { x: number; y: number } {
  const box = document.querySelector(`[data-column="${status}"]`)?.getBoundingClientRect()
  if (!box) return { x: 0.5, y: 0.4 }
  return {
    x: clamp((box.left + box.width / 2) / window.innerWidth, 0.08, 0.92),
    y: clamp((box.top + 90) / window.innerHeight, 0.2, 0.75),
  }
}

export function burstsFor(status: CandidatureStatus, origin: { x: number; y: number }): Options[] {
  if (status === "interview") {
    return [{ particleCount: 80, spread: 75, startVelocity: 34, origin, colors: VIOLET }]
  }
  if (status === "accepted") {
    return [
      { particleCount: 110, spread: 90, startVelocity: 40, origin, colors: GREEN },
      { particleCount: 90, angle: 60, spread: 65, startVelocity: 58, origin: { x: 0, y: 0.75 }, colors: GREEN },
      { particleCount: 90, angle: 120, spread: 65, startVelocity: 58, origin: { x: 1, y: 0.75 }, colors: GREEN },
    ]
  }
  return []
}

/** Only fetched by who gets that far. */
async function loadConfetti(): Promise<CreateTypes> {
  confetti ??= (await import("canvas-confetti")).default as CreateTypes
  return confetti
}

function getSound(): HTMLAudioElement {
  sound ??= Object.assign(new Audio(SOUND), { volume: 0.6, preload: "auto" })
  return sound
}

/** From the start, whether the sound is on or off: what the settings let the user hear. */
export function playSuccessSound(): Promise<void> {
  const audio = getSound()
  audio.currentTime = 0
  return audio.play()
}

const hasSound = (status: CandidatureStatus) =>
  status === "accepted" && useCandidatureSettingsStore.getState().isSoundOn

/** To call from the gesture itself: fetches early what the answer of the server will start. */
export function prepareCelebration(status: CandidatureStatus) {
  if (status !== "interview" && status !== "accepted") return
  void loadConfetti().catch(() => undefined)
  if (hasSound(status)) getSound().load()
}

/** Confetti for an interview or an acceptance, and a sound for the latter unless the user turned it off. */
export async function celebrate(status: CandidatureStatus): Promise<void> {
  stopCelebration()
  const current = run
  const options = burstsFor(status, originOf(status))
  if (options.length === 0) return

  if (hasSound(status)) {
    // The browser refuses to play before the first gesture on the page: nothing to do about it.
    playSuccessSound().catch(() => undefined)
  }

  const shoot = await loadConfetti()
  if (current !== run) return
  bursts = options.map((burst, index) =>
    window.setTimeout(
      () => void shoot({ ...burst, ticks: 180, zIndex: 60, disableForReducedMotion: true }),
      index * BURST_GAP,
    ),
  )
}

export function stopCelebration(): void {
  run += 1
  bursts.forEach(window.clearTimeout)
  bursts = []
  sound?.pause()
  confetti?.reset()
}
