import { vi } from "vitest"

/**
 * Stands in for the browser's SpeechRecognition, which jsdom does not have. The
 * methods the browser would call on the page (`begin`, `hear`, `fail`, `finish`)
 * are driven by the tests; wrap them in `act` when a component is listening.
 */
export class FakeSpeechRecognition {
  static instances: FakeSpeechRecognition[] = []
  /** Thrown by start(), as the browser does when a session is already running. */
  static startError: Error | null = null

  static last(): FakeSpeechRecognition {
    const recognition = FakeSpeechRecognition.instances.at(-1)
    if (!recognition) throw new Error("No recognition was created")
    return recognition
  }

  lang = ""
  continuous = true
  interimResults = false
  onstart: (() => void) | null = null
  onspeechstart: (() => void) | null = null
  onspeechend: (() => void) | null = null
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null = null
  onerror: ((event: { error: string }) => void) | null = null
  onend: (() => void) | null = null
  start = vi.fn(() => {
    if (FakeSpeechRecognition.startError) throw FakeSpeechRecognition.startError
  })
  stop = vi.fn()
  abort = vi.fn()

  constructor() {
    FakeSpeechRecognition.instances.push(this)
  }

  /** The microphone is open. */
  begin() {
    this.onstart?.()
  }

  /** The browser detected someone talking. */
  speechStart() {
    this.onspeechstart?.()
  }

  /** The browser detected the talking stopped. */
  speechEnd() {
    this.onspeechend?.()
  }

  /** Each argument is one result, as the browser splits the speech. */
  hear(...transcripts: string[]) {
    this.onresult?.({ results: transcripts.map((transcript) => [{ transcript }]) })
  }

  fail(error: string) {
    this.onerror?.({ error })
  }

  finish() {
    this.onend?.()
  }
}

/** Gives the page a speech recognition, as Chrome does (prefixed). */
export function installFakeSpeechRecognition() {
  FakeSpeechRecognition.instances = []
  FakeSpeechRecognition.startError = null
  vi.stubGlobal("webkitSpeechRecognition", FakeSpeechRecognition)
}
