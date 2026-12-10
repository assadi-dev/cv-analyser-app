import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { act, renderHook } from "@testing-library/react"
import { useSpeechRecognition } from "../../app/(dashboard)/analyser/_hooks/useSpeechRecognition"
import { FakeSpeechRecognition, installFakeSpeechRecognition } from "./fakeSpeechRecognition"

const MICROPHONE_DENIED = "Accès au micro refusé. Autorisez-le dans votre navigateur pour dicter."

function setup() {
  const onTranscript = vi.fn()
  const onError = vi.fn()
  const hook = renderHook(() => useSpeechRecognition({ onTranscript, onError }))
  return { ...hook, onTranscript, onError }
}

describe("useSpeechRecognition", () => {
  beforeEach(() => {
    installFakeSpeechRecognition()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  describe("support", () => {
    it("is not supported where the browser has no speech recognition, and starting does nothing", () => {
      vi.unstubAllGlobals()
      const { result } = setup()

      expect(result.current.supported).toBe(false)
      act(() => result.current.start())

      expect(FakeSpeechRecognition.instances).toHaveLength(0)
      expect(result.current.listening).toBe(false)
    })

    it("is supported through the prefixed name Chrome, Edge and Safari use", () => {
      expect(setup().result.current.supported).toBe(true)
    })

    it("is supported through the standard name too", () => {
      vi.unstubAllGlobals()
      vi.stubGlobal("SpeechRecognition", FakeSpeechRecognition)

      expect(setup().result.current.supported).toBe(true)
    })
  })

  describe("a session", () => {
    it("listens in French, and a pause in the speech does not end it", () => {
      const { result } = setup()

      act(() => result.current.start())

      const recognition = FakeSpeechRecognition.last()
      expect(recognition.start).toHaveBeenCalledOnce()
      expect(recognition.lang).toBe("fr-FR")
      expect(recognition.interimResults).toBe(true)
      expect(recognition.continuous).toBe(true)
    })

    it("is listening once the microphone is open, not when it was only asked for", () => {
      const { result } = setup()

      act(() => result.current.start())
      expect(result.current.listening).toBe(false)

      act(() => FakeSpeechRecognition.last().begin())
      expect(result.current.listening).toBe(true)
    })

    it("stops listening once it is stopped and the browser has closed the session, and can start another", () => {
      const { result } = setup()
      act(() => result.current.start())
      act(() => FakeSpeechRecognition.last().begin())

      act(() => result.current.stop())
      act(() => FakeSpeechRecognition.last().finish())
      expect(result.current.listening).toBe(false)

      act(() => result.current.start())
      expect(FakeSpeechRecognition.instances).toHaveLength(2)
    })

    it("runs one session at a time", () => {
      const { result } = setup()

      act(() => result.current.start())
      act(() => result.current.start())

      expect(FakeSpeechRecognition.instances).toHaveLength(1)
    })

    it("toggles: the first call starts, the next one stops without cutting what was said", () => {
      const { result } = setup()

      act(() => result.current.toggle())
      const recognition = FakeSpeechRecognition.last()
      expect(recognition.start).toHaveBeenCalledOnce()

      act(() => result.current.toggle())
      expect(recognition.stop).toHaveBeenCalledOnce()
      expect(recognition.abort).not.toHaveBeenCalled()
    })
  })

  describe("the transcript", () => {
    it("is everything heard so far as one string, trimmed", () => {
      const { result, onTranscript } = setup()
      act(() => result.current.start())

      act(() => FakeSpeechRecognition.last().hear(" bonjour", " tout le monde "))

      expect(onTranscript).toHaveBeenLastCalledWith("bonjour tout le monde")
    })

    it("is the whole text each time, the browser revising its last words", () => {
      const { result, onTranscript } = setup()
      act(() => result.current.start())

      act(() => FakeSpeechRecognition.last().hear("mon sc"))
      act(() => FakeSpeechRecognition.last().hear("mon score"))

      expect(onTranscript.mock.calls).toEqual([["mon sc"], ["mon score"]])
    })

    it("still arrives after a stop: stopping ends the listening, not what was said", () => {
      const { result, onTranscript } = setup()
      act(() => result.current.start())
      act(() => result.current.stop())

      act(() => FakeSpeechRecognition.last().hear("dernier mot"))

      expect(onTranscript).toHaveBeenCalledWith("dernier mot")
    })

    it("is dropped once the session was aborted", () => {
      const { result, onTranscript } = setup()
      act(() => result.current.start())
      const recognition = FakeSpeechRecognition.last()
      act(() => recognition.begin())

      act(() => result.current.abort())
      act(() => recognition.hear("trop tard"))

      expect(recognition.abort).toHaveBeenCalledOnce()
      expect(onTranscript).not.toHaveBeenCalled()
      expect(result.current.listening).toBe(false)
    })

    it("goes to the latest callback, not the one the session started with", () => {
      const first = vi.fn()
      const second = vi.fn()
      const { result, rerender } = renderHook(({ onTranscript }) => useSpeechRecognition({ onTranscript }), {
        initialProps: { onTranscript: first },
      })
      act(() => result.current.start())

      rerender({ onTranscript: second })
      act(() => FakeSpeechRecognition.last().hear("bonjour"))

      expect(first).not.toHaveBeenCalled()
      expect(second).toHaveBeenCalledWith("bonjour")
    })
  })

  describe("a dictation that lasts until the person stops it", () => {
    function startOpened() {
      const hook = setup()
      act(() => hook.result.current.start())
      const recognition = FakeSpeechRecognition.last()
      act(() => recognition.begin())
      return { ...hook, recognition }
    }

    it("is picked up again when the browser closes its session by itself", () => {
      const { result, recognition } = startOpened()

      act(() => recognition.finish())

      expect(recognition.start).toHaveBeenCalledTimes(2)
      expect(FakeSpeechRecognition.instances).toHaveLength(1)
      expect(result.current.listening).toBe(true)
    })

    it("carries what was heard over to the next session, whose own results start from zero", () => {
      const { result, recognition, onTranscript } = startOpened()
      act(() => recognition.hear("bonjour"))
      act(() => recognition.finish())
      act(() => recognition.begin())

      act(() => recognition.hear("tout le"))
      act(() => recognition.hear("tout le monde"))

      expect(onTranscript.mock.calls.map(([text]) => text)).toEqual([
        "bonjour",
        "bonjour tout le",
        "bonjour tout le monde",
      ])
      expect(result.current.listening).toBe(true)
    })

    it("carries nothing over from a session that heard nothing", () => {
      const { recognition, onTranscript } = startOpened()
      act(() => recognition.finish())
      act(() => recognition.begin())

      act(() => recognition.hear("bonjour"))

      expect(onTranscript).toHaveBeenLastCalledWith("bonjour")
    })

    it("starts from nothing on a new dictation, not from the previous one", () => {
      const { result, recognition, onTranscript } = startOpened()
      act(() => recognition.hear("bonjour"))
      act(() => recognition.finish())
      act(() => recognition.begin())
      act(() => recognition.hear("ça va"))
      act(() => result.current.stop())
      act(() => recognition.finish())

      act(() => result.current.start())
      act(() => FakeSpeechRecognition.last().begin())
      act(() => FakeSpeechRecognition.last().hear("salut"))

      expect(onTranscript).toHaveBeenLastCalledWith("salut")
    })

    it("ends for good when the person stops it, and is not picked up again", () => {
      const { result, recognition } = startOpened()

      act(() => result.current.stop())
      act(() => recognition.finish())

      expect(recognition.start).toHaveBeenCalledOnce()
      expect(result.current.listening).toBe(false)
    })

    it("goes on through a silence: nobody talking is not a reason to stop", () => {
      const { result, recognition, onError } = startOpened()

      act(() => recognition.fail("no-speech"))
      act(() => recognition.finish())

      expect(recognition.start).toHaveBeenCalledTimes(2)
      expect(result.current.listening).toBe(true)
      expect(onError).not.toHaveBeenCalled()
    })

    it.each([["not-allowed"], ["audio-capture"], ["network"]])(
      "ends on %s, which opening a new session would only repeat",
      (code) => {
        const { result, recognition, onError } = startOpened()

        act(() => recognition.fail(code))
        act(() => recognition.finish())

        expect(recognition.start).toHaveBeenCalledOnce()
        expect(result.current.listening).toBe(false)
        expect(onError).toHaveBeenCalledOnce()
      },
    )

    it("does not retry a session that never managed to open, which would loop", () => {
      const { result } = setup()
      act(() => result.current.start())
      const recognition = FakeSpeechRecognition.last()

      act(() => recognition.finish())

      expect(recognition.start).toHaveBeenCalledOnce()
      expect(result.current.listening).toBe(false)
    })

    it("ends when the next session cannot be opened, and can be started again", () => {
      const { result, recognition } = startOpened()
      FakeSpeechRecognition.startError = new DOMException("busy", "InvalidStateError")

      act(() => recognition.finish())
      expect(result.current.listening).toBe(false)

      FakeSpeechRecognition.startError = null
      act(() => result.current.start())
      expect(FakeSpeechRecognition.instances).toHaveLength(2)
    })

    it("can be cancelled between two sessions", () => {
      const { result, recognition, onTranscript } = startOpened()
      act(() => recognition.hear("bonjour"))
      act(() => recognition.finish())

      act(() => result.current.abort())
      act(() => recognition.hear("trop tard"))

      expect(onTranscript).toHaveBeenCalledTimes(1)
      expect(result.current.listening).toBe(false)
    })
  })

  describe("speaking", () => {
    beforeEach(() => {
      vi.useFakeTimers()
    })

    afterEach(() => {
      vi.useRealTimers()
    })

    function startOpened() {
      const hook = setup()
      act(() => hook.result.current.start())
      const recognition = FakeSpeechRecognition.last()
      act(() => recognition.begin())
      return { ...hook, recognition }
    }

    it("is off until someone is heard", () => {
      expect(startOpened().result.current.speaking).toBe(false)
    })

    it("is on while words come in, and off a moment after the last ones", () => {
      const { result, recognition } = startOpened()

      act(() => recognition.hear("bonjour"))
      expect(result.current.speaking).toBe(true)

      act(() => vi.advanceTimersByTime(700))
      expect(result.current.speaking).toBe(true)

      act(() => vi.advanceTimersByTime(200))
      expect(result.current.speaking).toBe(false)
    })

    it("stays on as long as the words keep coming", () => {
      const { result, recognition } = startOpened()

      act(() => recognition.hear("bonjour"))
      act(() => vi.advanceTimersByTime(500))
      act(() => recognition.hear("bonjour à"))
      act(() => vi.advanceTimersByTime(500))
      expect(result.current.speaking).toBe(true)

      act(() => vi.advanceTimersByTime(400))
      expect(result.current.speaking).toBe(false)
    })

    it("is not turned on by a result with no words in it", () => {
      const { result, recognition } = startOpened()

      act(() => recognition.hear("  "))

      expect(result.current.speaking).toBe(false)
    })

    it("follows the browser's own sense of when the person starts and stops", () => {
      const { result, recognition } = startOpened()

      act(() => recognition.speechStart())
      expect(result.current.speaking).toBe(true)

      act(() => recognition.speechEnd())
      expect(result.current.speaking).toBe(false)
    })

    it("goes off when the dictation is stopped, cancelled or ended", () => {
      const { result, recognition } = startOpened()
      act(() => recognition.hear("bonjour"))
      act(() => result.current.stop())
      act(() => recognition.finish())
      expect(result.current.speaking).toBe(false)

      act(() => result.current.start())
      act(() => FakeSpeechRecognition.last().begin())
      act(() => FakeSpeechRecognition.last().hear("salut"))
      expect(result.current.speaking).toBe(true)
      act(() => result.current.abort())
      expect(result.current.speaking).toBe(false)
    })

    it("is not turned on by a session that was cancelled", () => {
      const { result, recognition } = startOpened()
      act(() => result.current.abort())

      act(() => recognition.speechStart())

      expect(result.current.speaking).toBe(false)
    })

    it("does not fall off in the gap while the next session opens", () => {
      const { result, recognition } = startOpened()
      act(() => recognition.hear("bonjour"))

      act(() => recognition.finish())

      expect(result.current.speaking).toBe(true)
    })
  })

  describe("a session that is no longer the current one", () => {
    it("cannot switch off the indicator of the session that replaced it", () => {
      const { result } = setup()
      act(() => result.current.start())
      const old = FakeSpeechRecognition.last()
      act(() => result.current.abort())

      act(() => result.current.start())
      act(() => FakeSpeechRecognition.last().begin())
      expect(result.current.listening).toBe(true)

      act(() => old.finish())
      expect(result.current.listening).toBe(true)
    })

    it("cannot report an error against the session that replaced it", () => {
      const { result, onError } = setup()
      act(() => result.current.start())
      const old = FakeSpeechRecognition.last()
      act(() => result.current.abort())
      act(() => result.current.start())

      act(() => old.fail("network"))

      expect(onError).not.toHaveBeenCalled()
    })
  })

  describe("errors", () => {
    it.each([["not-allowed"], ["service-not-allowed"]])("explains a refused microphone (%s)", (code) => {
      const { result, onError } = setup()
      act(() => result.current.start())

      act(() => FakeSpeechRecognition.last().fail(code))

      expect(onError.mock.calls).toEqual([[MICROPHONE_DENIED]])
    })

    it("explains a missing microphone", () => {
      const { result, onError } = setup()
      act(() => result.current.start())

      act(() => FakeSpeechRecognition.last().fail("audio-capture"))

      expect(onError.mock.calls).toEqual([["Aucun micro détecté."]])
    })

    it("explains an unreachable recognition service", () => {
      const { result, onError } = setup()
      act(() => result.current.start())

      act(() => FakeSpeechRecognition.last().fail("network"))

      expect(onError.mock.calls).toEqual([["La dictée est indisponible : le service de reconnaissance vocale est injoignable."]])
    })

    it("says something for a code it does not know", () => {
      const { result, onError } = setup()
      act(() => result.current.start())

      act(() => FakeSpeechRecognition.last().fail("bad-grammar"))

      expect(onError.mock.calls).toEqual([["La dictée vocale a échoué."]])
    })

    it.each([["no-speech"], ["aborted"]])("stays quiet on %s: nothing went wrong", (code) => {
      const { result, onError } = setup()
      act(() => result.current.start())

      act(() => FakeSpeechRecognition.last().fail(code))

      expect(onError).not.toHaveBeenCalled()
    })

    it("reports a start that throws, and lets the user try again", () => {
      const { result, onError } = setup()
      FakeSpeechRecognition.startError = new DOMException("already started", "InvalidStateError")

      act(() => result.current.start())
      expect(onError.mock.calls).toEqual([["La dictée vocale a échoué."]])

      FakeSpeechRecognition.startError = null
      act(() => result.current.start())
      expect(FakeSpeechRecognition.instances).toHaveLength(2)
      expect(FakeSpeechRecognition.last().start).toHaveBeenCalledOnce()
    })
  })

  it("cancels the session when the component goes away, so the microphone is not left open", () => {
    const { result, unmount } = setup()
    act(() => result.current.start())
    const recognition = FakeSpeechRecognition.last()

    unmount()

    expect(recognition.abort).toHaveBeenCalledOnce()
  })
})
