import { leaveIfSessionExpired } from "@/lib/session-expired"

/** The server refused the request before any event. `code` is the API's own when it gave one. */
export class StreamRefusedError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    /** What is wrong, when the code alone does not say: "key_missing". */
    public readonly reason?: string,
  ) {
    super(message)
    this.name = "StreamRefusedError"
  }
}

/** Reads the `{ error, code, cause }` body the relays answer with. */
async function toError(response: Response): Promise<StreamRefusedError> {
  const body = (await response.json().catch(() => null)) as { error?: string; code?: string; cause?: string } | null
  const status = `HTTP_${response.status}`
  return new StreamRefusedError(body?.code ?? status, body?.error ?? status, body?.cause)
}

function parseLine<TEvent>(line: string): TEvent | null {
  const data = line.trim().match(/^data:\s*(.+)$/)?.[1]
  if (!data) return null
  try {
    return JSON.parse(data) as TEvent
  } catch {
    return null
  }
}

/**
 * POSTs, then gives the server's events one by one. `fetch` rather than
 * `EventSource`, which can only GET.
 *
 * It ends when the connection does, whether or not the last event came: the
 * caller knows which one it was waiting for.
 */
export async function* postForEvents<TEvent>(url: string, body: BodyInit, signal?: AbortSignal): AsyncGenerator<TEvent> {
  const response = await fetch(url, { method: "POST", body, signal })
  if (!response.ok) {
    if (response.status === 401) await leaveIfSessionExpired()
    throw await toError(response)
  }
  if (!response.body) return

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let pending = ""
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) return
      const lines = (pending + decoder.decode(value, { stream: true })).split("\n")
      pending = lines.pop() ?? ""
      for (const line of lines) {
        const event = parseLine<TEvent>(line)
        if (event) yield event
      }
    }
  } finally {
    // The caller may stop before the end.
    void reader.cancel().catch(() => undefined)
  }
}
