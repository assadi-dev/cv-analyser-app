import { afterEach, describe, expect, it, vi } from "vitest"

vi.mock("@/lib/session-expired", () => ({ leaveIfSessionExpired: vi.fn() }))

import { StreamRefusedError, postForEvents } from "@/lib/event-stream"
import { leaveIfSessionExpired } from "@/lib/session-expired"

const answer = (response: Response) => vi.stubGlobal("fetch", vi.fn(async () => response))

/** The bytes as the network cuts them, wherever that falls. */
const inPieces = (...pieces: Uint8Array[]) =>
  new Response(new ReadableStream({ start: (controller) => (pieces.forEach((piece) => controller.enqueue(piece)), controller.close()) }))

async function collect() {
  const events: unknown[] = []
  for await (const event of postForEvents("/api/x", "{}")) events.push(event)
  return events
}

describe("postForEvents", () => {
  afterEach(() => {
    vi.clearAllMocks()
    vi.unstubAllGlobals()
  })

  it("puts back together events cut anywhere, even inside a letter", async () => {
    const bytes = new TextEncoder().encode('data: {"mot":"été"}\n\ndata: {"n":2}\n\n')
    answer(inPieces(bytes.slice(0, 14), bytes.slice(14, 30), bytes.slice(30)))

    await expect(collect()).resolves.toEqual([{ mot: "été" }, { n: 2 }])
  })

  it("skips what is not an event", async () => {
    answer(new Response(': ping\n\ndata: {cassé\n\ndata: {"n":1}\n\n'))

    await expect(collect()).resolves.toEqual([{ n: 1 }])
  })

  it("gives the code of a refusal, or its status when it has none", async () => {
    answer(new Response(JSON.stringify({ error: "No text", code: "CV_TEXT_UNREADABLE" }), { status: 422 }))
    await expect(collect()).rejects.toMatchObject({ code: "CV_TEXT_UNREADABLE", message: "No text" })

    answer(new Response(JSON.stringify({ error: "x", code: "AI_SERVICE_NOT_CONFIGURED", cause: "key_missing" }), { status: 409 }))
    await expect(collect()).rejects.toMatchObject({ code: "AI_SERVICE_NOT_CONFIGURED", reason: "key_missing" })

    answer(new Response("<html>", { status: 502 }))
    await expect(collect()).rejects.toEqual(new StreamRefusedError("HTTP_502", "HTTP_502"))
  })

  it("leaves the page when the session is over", async () => {
    answer(new Response("{}", { status: 401 }))

    await expect(collect()).rejects.toBeInstanceOf(StreamRefusedError)
    expect(leaveIfSessionExpired).toHaveBeenCalledOnce()
  })
})
