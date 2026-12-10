import { vi } from "vitest"

/**
 * Stands in for the microphone and Web Audio, which jsdom does not have: a
 * stream whose tracks can be checked for being released, an AudioContext whose
 * analyser plays back a spectrum the test sets, and animation frames that only
 * run when the test says so.
 */
export class FakeAnalyser {
  fftSize = 0
  smoothingTimeConstant = 0
  frequencyBinCount = 512
  /** What the next getByteFrequencyData returns. */
  spectrum = new Uint8Array(512)
  connect = vi.fn()
  getByteFrequencyData = vi.fn((target: Uint8Array) => target.set(this.spectrum.subarray(0, target.length)))
}

export class FakeAudioContext {
  static instances: FakeAudioContext[] = []
  /** While set, resume() does not settle until it does: a browser that wakes the audio slowly. */
  static resumeGate: Promise<void> | null = null
  static last(): FakeAudioContext {
    const context = FakeAudioContext.instances.at(-1)
    if (!context) throw new Error("No audio context was created")
    return context
  }

  sampleRate = 48000
  destination = { kind: "destination" }
  analyser = new FakeAnalyser()
  source = { connect: vi.fn(), disconnect: vi.fn() }
  resume = vi.fn(() => FakeAudioContext.resumeGate ?? Promise.resolve())
  close = vi.fn(async () => {})
  createAnalyser = vi.fn(() => this.analyser)
  createMediaStreamSource = vi.fn(() => this.source)

  constructor() {
    FakeAudioContext.instances.push(this)
  }
}

export function fakeStream() {
  const track = { stop: vi.fn() }
  return { track, stream: { getTracks: () => [track] } as unknown as MediaStream }
}

interface Microphone {
  getUserMedia: ReturnType<typeof vi.fn>
  track: { stop: ReturnType<typeof vi.fn> }
  /** Runs every animation frame asked for since the last call. */
  frame: () => void
  /** Frames asked for and not run yet. */
  pendingFrames: () => number
  restore: () => void
}

/** A Chromium with a working microphone; pass `getUserMedia` to make it refuse or wait. */
export function installFakeMicrophone(getUserMedia?: (constraints: MediaStreamConstraints) => Promise<MediaStream>): Microphone {
  const { track, stream } = fakeStream()
  const open = vi.fn(getUserMedia ?? (async () => stream))

  FakeAudioContext.instances = []
  FakeAudioContext.resumeGate = null
  Object.defineProperty(navigator, "userAgentData", { configurable: true, value: {} })
  Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: open } })
  vi.stubGlobal("AudioContext", FakeAudioContext)

  let nextId = 0
  const frames = new Map<number, FrameRequestCallback>()
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    frames.set(++nextId, callback)
    return nextId
  })
  vi.stubGlobal("cancelAnimationFrame", (id: number) => {
    frames.delete(id)
  })

  return {
    getUserMedia: open,
    track,
    frame: () => {
      const due = [...frames.values()]
      frames.clear()
      due.forEach((callback) => callback(0))
    },
    pendingFrames: () => frames.size,
    restore: () => {
      delete (navigator as unknown as Record<string, unknown>).userAgentData
      delete (navigator as unknown as Record<string, unknown>).mediaDevices
      vi.unstubAllGlobals()
    },
  }
}
