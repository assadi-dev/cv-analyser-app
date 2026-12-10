import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { act, renderHook } from "@testing-library/react"
import { useVoiceLevels } from "../../app/(dashboard)/analyser/_hooks/useVoiceLevels"
import { FakeAudioContext, fakeStream, installFakeMicrophone } from "./fakeAudio"

const BANDS = 5

/** Lets the promises of opening the microphone settle. */
async function settle() {
  await act(async () => {
    await Promise.resolve()
    await Promise.resolve()
    await Promise.resolve()
  })
}

describe("useVoiceLevels", () => {
  let microphone: ReturnType<typeof installFakeMicrophone>
  const onLevels = vi.fn()

  function setup(active = true) {
    return renderHook(({ active, onLevels }) => useVoiceLevels({ active, bands: BANDS, onLevels }), {
      initialProps: { active, onLevels },
    })
  }

  beforeEach(() => {
    onLevels.mockReset()
    microphone = installFakeMicrophone()
  })

  afterEach(() => {
    microphone.restore()
  })

  describe("where the voice cannot be measured", () => {
    it("is unavailable outside Chromium, where a second microphone beside the recognition was not tried", () => {
      delete (navigator as unknown as Record<string, unknown>).userAgentData

      const { result } = setup()

      expect(result.current.status).toBe("unavailable")
      expect(microphone.getUserMedia).not.toHaveBeenCalled()
    })

    it("is unavailable without access to the microphone", () => {
      delete (navigator as unknown as Record<string, unknown>).mediaDevices

      expect(setup().result.current.status).toBe("unavailable")
    })

    it("is unavailable without Web Audio", () => {
      vi.stubGlobal("AudioContext", undefined)

      const { result } = setup()

      expect(result.current.status).toBe("unavailable")
      expect(microphone.getUserMedia).not.toHaveBeenCalled()
    })

    it("is unavailable for someone who asked for less motion", () => {
      vi.stubGlobal("matchMedia", () => ({ matches: true }))

      const { result } = setup()

      expect(result.current.status).toBe("unavailable")
      expect(microphone.getUserMedia).not.toHaveBeenCalled()
    })

    it("does not touch the microphone while it is not active", () => {
      const { result } = setup(false)

      expect(result.current.status).toBe("pending")
      expect(microphone.getUserMedia).not.toHaveBeenCalled()
    })

    it("is unavailable when the microphone is refused, and nothing is left running", async () => {
      microphone.restore()
      microphone = installFakeMicrophone(async () => {
        throw new DOMException("denied", "NotAllowedError")
      })

      const { result } = setup()
      await settle()

      expect(result.current.status).toBe("unavailable")
      expect(microphone.pendingFrames()).toBe(0)
      expect(FakeAudioContext.instances).toHaveLength(0)
    })
  })

  describe("measuring", () => {
    it("is pending while the microphone opens, then live", async () => {
      const { result } = setup()
      expect(result.current.status).toBe("pending")

      await settle()

      expect(microphone.getUserMedia).toHaveBeenCalledOnce()
      expect(result.current.status).toBe("live")
    })

    it("asks for the microphone and nothing else, so no camera or screen", async () => {
      setup()
      await settle()

      expect(microphone.getUserMedia).toHaveBeenCalledWith({ audio: true })
    })

    it("only analyses the sound: it is never sent to the speakers", async () => {
      setup()
      await settle()

      const context = FakeAudioContext.last()
      expect(context.source.connect.mock.calls).toEqual([[context.analyser]])
      expect(context.analyser.connect).not.toHaveBeenCalled()
      expect(context.analyser.fftSize).toBe(1024)
    })

    it("reports one level per band on every frame", async () => {
      setup()
      await settle()

      microphone.frame()
      microphone.frame()

      expect(onLevels).toHaveBeenCalledTimes(2)
      expect(onLevels.mock.calls[0]![0]).toHaveLength(BANDS)
    })

    it("reports zero levels for silence and raised ones for a voice", async () => {
      setup()
      await settle()
      const { analyser } = FakeAudioContext.last()

      microphone.frame()
      expect(onLevels).toHaveBeenLastCalledWith([0, 0, 0, 0, 0])

      analyser.spectrum.fill(220)
      microphone.frame()
      const heard = onLevels.mock.calls.at(-1)![0] as number[]
      expect(heard.every((level) => level > 0.5 && level <= 1)).toBe(true)
    })

    it("lets the levels fall back gradually once the voice stops", async () => {
      setup()
      await settle()
      const { analyser } = FakeAudioContext.last()
      analyser.spectrum.fill(255)
      microphone.frame()
      const loud = onLevels.mock.calls.at(-1)![0] as number[]

      analyser.spectrum.fill(0)
      microphone.frame()
      const falling = onLevels.mock.calls.at(-1)![0] as number[]

      falling.forEach((level, band) => {
        expect(level).toBeGreaterThan(0)
        expect(level).toBeLessThan(loud[band]!)
      })
    })

    it("reports to the latest callback", async () => {
      const later = vi.fn()
      const { rerender } = setup()
      await settle()

      rerender({ active: true, onLevels: later })
      microphone.frame()

      expect(onLevels).not.toHaveBeenCalled()
      expect(later).toHaveBeenCalledOnce()
    })
  })

  describe("letting go of the microphone", () => {
    it("releases it, closes the audio and stops the frames when the component goes away", async () => {
      const { unmount } = setup()
      await settle()
      expect(microphone.pendingFrames()).toBe(1)

      unmount()

      expect(microphone.track.stop).toHaveBeenCalledOnce()
      expect(FakeAudioContext.last().close).toHaveBeenCalledOnce()
      expect(microphone.pendingFrames()).toBe(0)
    })

    it("releases it when it stops being active, and takes it again when it is active again", async () => {
      const { rerender } = setup()
      await settle()

      rerender({ active: false, onLevels })
      expect(microphone.track.stop).toHaveBeenCalledOnce()
      expect(microphone.pendingFrames()).toBe(0)

      rerender({ active: true, onLevels })
      await settle()
      expect(microphone.getUserMedia).toHaveBeenCalledTimes(2)
      expect(microphone.pendingFrames()).toBe(1)
    })

    it("releases a microphone that opens after it was no longer wanted, without analysing it", async () => {
      const { track, stream } = fakeStream()
      let grant: (stream: MediaStream) => void = () => {}
      microphone.restore()
      microphone = installFakeMicrophone(() => new Promise<MediaStream>((resolve) => (grant = resolve)))

      const { unmount } = setup()
      unmount()
      await act(async () => grant(stream))

      expect(track.stop).toHaveBeenCalledOnce()
      expect(FakeAudioContext.instances).toHaveLength(0)
      expect(microphone.pendingFrames()).toBe(0)
    })

    it("does not start the frames if it was stopped while the audio was waking up", async () => {
      let wake: () => void = () => {}
      FakeAudioContext.resumeGate = new Promise<void>((resolve) => (wake = resolve))
      const { unmount } = setup()
      await settle()
      const context = FakeAudioContext.last()
      expect(context.resume).toHaveBeenCalledOnce()

      unmount()
      await act(async () => wake())

      expect(microphone.track.stop).toHaveBeenCalledOnce()
      expect(context.close).toHaveBeenCalledOnce()
      expect(context.createAnalyser).not.toHaveBeenCalled()
      expect(microphone.pendingFrames()).toBe(0)
    })
  })
})
