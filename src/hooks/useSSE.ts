"use client"

// React Compiler (Next.js 16) handles memoization automatically.
// useCallback and useMemo are no longer needed.
import { useRef, useState } from "react"
import { leaveIfSessionExpired } from "@/lib/session-expired"
import type { AnalyseStep, SSEEvent } from "@/types"
import { getApiToken } from "@/lib/api"

export type SSEStatus = "idle" | "connecting" | "streaming" | "done" | "error"

export interface SSEState {
  status: SSEStatus
  progress: number
  currentStep: AnalyseStep | null
  error: string | null
  analyseId: string | null
}

const INITIAL_STATE: SSEState = {
  status: "idle",
  progress: 0,
  currentStep: null,
  error: null,
  analyseId: null,
}

/** The server refused the request before any stream started. */
class SSEHttpError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string
  ) {
    super(message)
    this.name = "SSEHttpError"
  }
}

/** Reads the `{ error, code }` body the proxy routes answer with. */
async function readHttpError(res: Response): Promise<SSEHttpError> {
  const body = (await res.json().catch(() => null)) as { error?: string; code?: string } | null
  return new SSEHttpError(res.status, body?.code ?? `HTTP_${res.status}`, body?.error ?? `HTTP ${res.status}`)
}

/**
 * Hook for consuming SSE streams from the analysis endpoint.
 *
 * Uses fetch + ReadableStream instead of EventSource
 * so we can inject the Authorization header.
 *
 * @param onEvent - Callback called for each parsed SSE event.
 */
export function useSSE(onEvent?: (event: SSEEvent) => void) {
  const [state, setState] = useState<SSEState>(INITIAL_STATE)
  const abortRef = useRef<AbortController | null>(null)

  async function start(
    url: string,
    body: {
      job_description: string
      /** The CV as a file — or leave it out and send `cv_id` for a stored one. */
      cv_file?: File
      cv_id?: string
      candidature_id?: string
    }
  ) {
    // Cancel any in-progress stream
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setState({ ...INITIAL_STATE, status: "connecting" })

    const token = getApiToken()
    const apiUrl = `${process.env.NEXT_PUBLIC_APP_URL ?? ""}${url}`
    const formData = new FormData()
    formData.append("job_description", body.job_description)
    if (body.cv_file) formData.append("cv_file", body.cv_file)
    if (body.cv_id) formData.append("cv_id", body.cv_id)
    if (body.candidature_id) formData.append("candidature_id", body.candidature_id)

    try {
      const res = await fetch(apiUrl, {
        method: "POST",
        body: formData,
        signal: controller.signal,
      })

      if (!res.ok) {
        if (res.status === 401) await leaveIfSessionExpired()
        throw await readHttpError(res)
      }

      setState((s) => ({ ...s, status: "streaming" }))

      const reader = res.body?.getReader()
      if (!reader) throw new Error("No response body")

      const decoder = new TextDecoder()
      let buffer = ""

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split("\n")
        buffer = lines.pop() ?? ""

        for (const line of lines) {
          const trimmed = line.trim()
          if (!trimmed.startsWith("data:")) continue

          const jsonStr = trimmed.slice(5).trim()
          if (!jsonStr) continue

          try {
            const event: SSEEvent = JSON.parse(jsonStr)
            onEvent?.(event)

            if (event.type === "progress") {
              setState((s) => ({
                ...s,
                progress: event.progress,
                currentStep: event.step,
              }))
            } else if (event.type === "done") {
              setState((s) => ({
                ...s,
                status: "done",
                progress: 100,
                analyseId: event.analyse_id,
              }))
            } else if (event.type === "error") {
              setState((s) => ({
                ...s,
                status: "error",
                error: event.message,
              }))
            }
          } catch {
            // Skip malformed JSON lines
          }
        }
      }

      setState((s) => (s.status === "streaming" ? { ...s, status: "done" } : s))
    } catch (err) {
      if ((err as Error).name === "AbortError") return
      const message = (err as Error).message ?? "Streaming error"
      setState((s) => ({
        ...s,
        status: "error",
        error: message,
      }))
      // Reported like an error the stream itself sends: a refused request used
      // to set `state.error`, which nothing displays, so it failed silently.
      onEvent?.({
        type: "error",
        message,
        error_code: err instanceof SSEHttpError ? err.code : "STREAM_ERROR",
      })
    }
  }

  function stop() {
    abortRef.current?.abort()
    setState(INITIAL_STATE)
  }

  function reset() {
    setState(INITIAL_STATE)
  }

  return { state, start, stop, reset }
}
