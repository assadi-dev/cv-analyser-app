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
 * What to tell the user for each error code, or null when there is nothing to
 * say: `no-speech` is a silence (the session just ends) and `aborted` is us
 * cancelling on purpose.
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

interface UseSpeechRecognitionOptions {
    /** BCP 47 tag of the spoken language. */
    lang?: string
    /**
     * Everything heard since the session started, as one string. It is the whole
     * transcript each time and not a delta: the browser revises its last words as
     * it goes, so the caller replaces what it showed before.
     */
    onTranscript: (text: string) => void
    onError?: (message: string) => void
}

/**
 * Dictation through the browser's own speech recognition.
 *
 * `supported` is false on the server and on browsers without the API (Firefox),
 * so the caller can leave the control out altogether. One session at a time; it
 * ends by itself after a pause in the speech.
 */
export function useSpeechRecognition({ lang = "fr-FR", onTranscript, onError }: UseSpeechRecognitionOptions) {
    const supported = useSyncExternalStore(
        () => () => {},
        () => getRecognitionConstructor() !== null,
        () => false,
    )
    const [listening, setListening] = useState(false)

    // The session in progress, from start() until its `end` event. Events from a
    // session that is no longer this one (aborted, replaced) are ignored.
    const sessionRef = useRef<SpeechRecognitionLike | null>(null)

    // Callbacks are read at event time, so a session keeps working with the
    // caller's latest closures without start/stop changing identity.
    const callbacksRef = useRef({ onTranscript, onError })
    useEffect(() => {
        callbacksRef.current = { onTranscript, onError }
    })

    const start = useCallback(() => {
        const Recognition = getRecognitionConstructor()
        if (!Recognition || sessionRef.current) return

        const recognition = new Recognition()
        recognition.lang = lang
        // One utterance per session: Chrome on Android repeats words in
        // continuous mode, and a chat question is one breath anyway.
        recognition.continuous = false
        recognition.interimResults = true

        recognition.onstart = () => {
            if (sessionRef.current === recognition) setListening(true)
        }
        recognition.onresult = (event) => {
            if (sessionRef.current !== recognition) return
            const text = Array.from(event.results, (result) => result[0]?.transcript ?? "").join("").trim()
            callbacksRef.current.onTranscript(text)
        }
        recognition.onerror = (event) => {
            if (sessionRef.current !== recognition) return
            logError(event.error, "useSpeechRecognition")
            const message = describeError(event.error)
            if (message) callbacksRef.current.onError?.(message)
        }
        recognition.onend = () => {
            if (sessionRef.current === recognition) sessionRef.current = null
            // A newer session may already be running: it owns the indicator.
            if (sessionRef.current === null) setListening(false)
        }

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
    }, [lang])

    /** Ends the session and still delivers what was heard so far. */
    const stop = useCallback(() => {
        sessionRef.current?.stop()
    }, [])

    /** Cancels the session: whatever it still had to say is dropped. */
    const abort = useCallback(() => {
        const recognition = sessionRef.current
        sessionRef.current = null
        setListening(false)
        recognition?.abort()
    }, [])

    const toggle = useCallback(() => {
        if (sessionRef.current) stop()
        else start()
    }, [start, stop])

    useEffect(
        () => () => {
            const recognition = sessionRef.current
            sessionRef.current = null
            recognition?.abort()
        },
        [],
    )

    return { supported, listening, start, stop, abort, toggle }
}
