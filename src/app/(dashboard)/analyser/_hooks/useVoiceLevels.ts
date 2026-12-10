"use client"

import { useEffect, useRef, useState } from "react"
import { logError } from "@/lib/logger"
import { bandBins, bandLevels } from "../_lib/voice-levels"

/**
 * - `pending`: the microphone is being opened.
 * - `live`: the levels are being measured.
 * - `unavailable`: they cannot be measured here; the caller shows something
 *   else. Also the end state when the microphone could not be opened.
 */
export type VoiceMeterStatus = "pending" | "live" | "unavailable"

interface AudioWindow {
    AudioContext?: typeof AudioContext
    webkitAudioContext?: typeof AudioContext
}

function getAudioContextConstructor(): typeof AudioContext | null {
    const audioWindow = window as unknown as AudioWindow
    return audioWindow.AudioContext ?? audioWindow.webkitAudioContext ?? null
}

/**
 * Whether the voice can be measured here. The measure opens the microphone a
 * second time beside the browser's own recognition: that works in Chromium,
 * the only place it was tried. Elsewhere it is left out rather than risk
 * cutting the dictation off, and so is it for people who asked for less motion.
 */
function canMeasureVoice(): boolean {
    if (typeof window === "undefined" || typeof navigator === "undefined") return false
    if (!("userAgentData" in navigator)) return false
    if (!navigator.mediaDevices?.getUserMedia || !getAudioContextConstructor()) return false
    return !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
}

interface UseVoiceLevelsOptions {
    active: boolean
    /** How many frequency bands to report, low to high. */
    bands: number
    /**
     * Called on every animation frame with one level per band, 0 to 1. It is a
     * callback and not state so that bars can follow the voice at the screen's
     * pace without rendering a component sixty times a second.
     */
    onLevels: (levels: number[]) => void
}

/**
 * Measures the voice from the microphone while `active`, as one level per
 * frequency band. Nothing is recorded or sent anywhere: the sound goes to an
 * analyser and is never played back or kept, and the microphone is released as
 * soon as `active` ends.
 */
export function useVoiceLevels({ active, bands, onLevels }: UseVoiceLevelsOptions): { status: VoiceMeterStatus } {
    const [status, setStatus] = useState<VoiceMeterStatus>(() => (canMeasureVoice() ? "pending" : "unavailable"))

    const onLevelsRef = useRef(onLevels)
    useEffect(() => {
        onLevelsRef.current = onLevels
    })

    useEffect(() => {
        if (!active || !canMeasureVoice()) return

        let cancelled = false
        let frame = 0
        let stream: MediaStream | null = null
        let context: AudioContext | null = null

        async function open() {
            try {
                const media = await navigator.mediaDevices.getUserMedia({ audio: true })
                if (cancelled) {
                    media.getTracks().forEach((track) => track.stop())
                    return
                }
                stream = media

                const Context = getAudioContextConstructor()
                if (!Context) {
                    setStatus("unavailable")
                    return
                }
                context = new Context()
                // Created after a click, so it should run; resume() is for the browsers that start it suspended.
                await context.resume()
                // Stopped while it was resuming: the cleanup has already let go of everything.
                if (cancelled) return

                const analyser = context.createAnalyser()
                // 47 Hz per bin at 48 kHz: finer than the width of the lowest band, so no two bands are the same bins.
                analyser.fftSize = 1024
                analyser.smoothingTimeConstant = 0.5
                context.createMediaStreamSource(media).connect(analyser)

                const spectrum = new Uint8Array(analyser.frequencyBinCount)
                const bins = bandBins(bands, analyser.frequencyBinCount, context.sampleRate)
                let levels: number[] = new Array(bands).fill(0)

                const tick = () => {
                    analyser.getByteFrequencyData(spectrum)
                    levels = bandLevels(spectrum, bins, levels)
                    onLevelsRef.current(levels)
                    frame = requestAnimationFrame(tick)
                }
                frame = requestAnimationFrame(tick)
                setStatus("live")
            } catch (error) {
                // Refused, no microphone, or no way to analyse it: the caller
                // falls back to what it shows without levels.
                logError(error, "useVoiceLevels")
                if (!cancelled) setStatus("unavailable")
            }
        }
        void open()

        return () => {
            cancelled = true
            cancelAnimationFrame(frame)
            stream?.getTracks().forEach((track) => track.stop())
            context?.close().catch((error) => logError(error, "useVoiceLevels"))
            setStatus(canMeasureVoice() ? "pending" : "unavailable")
        }
    }, [active, bands])

    return { status }
}
