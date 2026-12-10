"use client"

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react"
import { logError } from "@/lib/logger"

// The Web Speech API is missing from TypeScript's lib.dom, and Chrome, Edge and
// Safari still ship it as `webkitSpeechRecognition`. Only what is used here is
// declared, so adding @types/dom-speech-recognition later changes nothing.
interface SpeechRecognitionResultLike {
    readonly [index: number]: { readonly transcript: string } | undefined
}

interface SpeechRecognitionLike {
    lang: string
    continuous: boolean
    interimResults: boolean
    onstart: (() => void) | null
    onspeechstart: (() => void) | null
    onspeechend: (() => void) | null
    onresult: ((event: { results: ArrayLike<SpeechRecognitionResultLike> }) => void) | null
    onerror: ((event: { error: string }) => void) | null
    onend: (() => void) | null
    start(): void
    stop(): void
    abort(): void
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike

interface SpeechWindow {
    SpeechRecognition?: SpeechRecognitionConstructor
    webkitSpeechRecognition?: SpeechRecognitionConstructor
}

function getRecognitionConstructor(): SpeechRecognitionConstructor | null {
    if (typeof window === "undefined") return null
    const speechWindow = window as unknown as SpeechWindow
    return speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition ?? null
}

const GENERIC_FAILURE = "La dictée vocale a échoué."
const MICROPHONE_DENIED = "Accès au micro refusé. Autorisez-le dans votre navigateur pour dicter."

/**
 * How long a sign of speech keeps `speaking` on. The browser does not always
 * tell when the person stops, and its words come in bursts, so the end is a
 * short silence after the last sign rather than an event.
 */
const SPEAKING_HOLD_MS = 800

/**
 * What to tell the user for each error code, or null when there is nothing to
 * say: `no-speech` is a silence (the session just carries on) and `aborted` is
 * us cancelling on purpose.
 */
function describeError(code: string): string | null {
    switch (code) {
        case "no-speech":
        case "aborted":
            return null
        case "not-allowed":
        case "service-not-allowed":
            return MICROPHONE_DENIED
        case "audio-capture":
            return "Aucun micro détecté."
        case "network":
            return "La dictée est indisponible : le service de reconnaissance vocale est injoignable."
        case "language-not-supported":
            return "Ce navigateur ne reconnaît pas le français à l'oral."
        default:
            return GENERIC_FAILURE
    }
}

function joinTranscripts(before: string, after: string): string {
    if (before === "") return after
    if (after === "") return before
    return `${before} ${after}`
}

interface UseSpeechRecognitionOptions {
    /** BCP 47 tag of the spoken language. */
    lang?: string
    /**
     * Everything heard since the dictation started, as one string. It is the
     * whole transcript each time and not a delta: the browser revises its last
     * words as it goes, so the caller replaces what it showed before.
     */
    onTranscript: (text: string) => void
    onError?: (message: string) => void
}

/**
 * Dictation through the browser's own speech recognition.
 *
 * The dictation lasts until `stop`, `abort` or `toggle` is called: the browser
 * ends its own sessions after a few seconds of silence, and each time the
 * hook opens the next one and carries the transcript over, so the person
 * decides when it is over. It also ends on an error that retrying cannot fix
 * (microphone refused or missing, service unreachable).
 *
 * `supported` is false on the server and on browsers without the API (Firefox),
 * so the caller can leave the control out altogether. `speaking` is on while
 * the person is heard talking, for the caller to show it.
 */
export function useSpeechRecognition({ lang = "fr-FR", onTranscript, onError }: UseSpeechRecognitionOptions) {
    const supported = useSyncExternalStore(
        () => () => {},
        () => getRecognitionConstructor() !== null,
        () => false,
    )
    const [listening, setListening] = useState(false)
    const [speaking, setSpeaking] = useState(false)

    // The dictation in progress, from start() until it is really over. Events
    // from one that is no longer this one (aborted, replaced) are ignored.
    const sessionRef = useRef<SpeechRecognitionLike | null>(null)
    // The person asked to stop, or an error says retrying is pointless: the
    // browser's session ending then ends the dictation.
    const endingRef = useRef(false)
    // The microphone has been open since the last (re)start. A session that ends
    // without ever opening is not retried, which would loop.
    const openedRef = useRef(false)
    // What earlier sessions of this dictation heard, and what the current one
    // has heard so far. A restarted session counts its results from zero.
    const carriedRef = useRef("")
    const heardRef = useRef("")
    const speakingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

    // Callbacks are read at event time, so a session keeps working with the
    // caller's latest closures without start/stop changing identity.
    const callbacksRef = useRef({ onTranscript, onError })
    useEffect(() => {
        callbacksRef.current = { onTranscript, onError }
    })

    const clearSpeaking = useCallback(() => {
        if (speakingTimerRef.current) clearTimeout(speakingTimerRef.current)
        speakingTimerRef.current = null
        setSpeaking(false)
    }, [])

    const markSpeaking = useCallback(() => {
        if (speakingTimerRef.current) clearTimeout(speakingTimerRef.current)
        setSpeaking(true)
        speakingTimerRef.current = setTimeout(() => {
            speakingTimerRef.current = null
            setSpeaking(false)
        }, SPEAKING_HOLD_MS)
    }, [])

    const start = useCallback(() => {
        const Recognition = getRecognitionConstructor()
        if (!Recognition || sessionRef.current) return

        const recognition = new Recognition()
        recognition.lang = lang
        // Continuous, so a pause does not end it: the dictation is the person's
        // to stop. (Chrome on Android is known to repeat words in this mode.)
        recognition.continuous = true
        recognition.interimResults = true

        recognition.onstart = () => {
            if (sessionRef.current !== recognition) return
            openedRef.current = true
            setListening(true)
        }
        recognition.onspeechstart = () => {
            if (sessionRef.current === recognition) markSpeaking()
        }
        recognition.onspeechend = () => {
            if (sessionRef.current === recognition) clearSpeaking()
        }
        recognition.onresult = (event) => {
            if (sessionRef.current !== recognition) return
            heardRef.current = Array.from(event.results, (result) => result[0]?.transcript ?? "").join("").trim()
            if (heardRef.current !== "") markSpeaking()
            callbacksRef.current.onTranscript(joinTranscripts(carriedRef.current, heardRef.current))
        }
        recognition.onerror = (event) => {
            if (sessionRef.current !== recognition) return
            logError(event.error, "useSpeechRecognition")
            // Silence is the one error that is not a reason to give up.
            if (event.error !== "no-speech") endingRef.current = true
            const message = describeError(event.error)
            if (message) callbacksRef.current.onError?.(message)
        }
        recognition.onend = () => {
            if (sessionRef.current !== recognition) {
                // Not the dictation in progress: it only has the last word if
                // there is none left, to put the indicators out.
                if (sessionRef.current === null) {
                    setListening(false)
                    clearSpeaking()
                }
                return
            }

            if (!endingRef.current && openedRef.current) {
                // The browser closed the session by itself (a stretch of
                // silence, a time limit): open the next one, which counts
                // its results from zero, after what this one heard.
                carriedRef.current = joinTranscripts(carriedRef.current, heardRef.current)
                heardRef.current = ""
                openedRef.current = false
                try {
                    recognition.start()
                    return
                } catch (error) {
                    logError(error, "useSpeechRecognition")
                }
            }

            sessionRef.current = null
            setListening(false)
            clearSpeaking()
        }

        endingRef.current = false
        openedRef.current = false
        carriedRef.current = ""
        heardRef.current = ""
        sessionRef.current = recognition
        try {
            recognition.start()
        } catch (error) {
            // start() throws when the document is not active or a session is
            // already running; either way there is nothing to listen to.
            logError(error, "useSpeechRecognition")
            sessionRef.current = null
            callbacksRef.current.onError?.(GENERIC_FAILURE)
        }
    }, [lang, markSpeaking, clearSpeaking])

    /** Ends the dictation and still delivers what was heard so far. */
    const stop = useCallback(() => {
        endingRef.current = true
        sessionRef.current?.stop()
    }, [])

    /** Cancels the dictation: whatever it still had to say is dropped. */
    const abort = useCallback(() => {
        const recognition = sessionRef.current
        sessionRef.current = null
        setListening(false)
        clearSpeaking()
        recognition?.abort()
    }, [clearSpeaking])

    const toggle = useCallback(() => {
        if (sessionRef.current) stop()
        else start()
    }, [start, stop])

    useEffect(
        () => () => {
            const recognition = sessionRef.current
            sessionRef.current = null
            if (speakingTimerRef.current) clearTimeout(speakingTimerRef.current)
            recognition?.abort()
        },
        [],
    )

    return { supported, listening, speaking, start, stop, abort, toggle }
}
