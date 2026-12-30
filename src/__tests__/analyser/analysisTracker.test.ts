import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const KEY = "cv-analyser:analyses"

/** The page loads: every store starts anew, and only what the browser keeps is left. */
async function load() {
  vi.resetModules()
  const { useAnalysisTracker } = await import("@/store/analysisTracker.store")
  // What the page finds is sorted a moment later.
  await new Promise((resolve) => setTimeout(resolve))
  return useAnalysisTracker
}

const run = { id: "run-1", candidatureId: null, cvId: "cv-1" }
const failure = { code: "AI_PROVIDER_ERROR", cause: "timeout", step: "ats" } as const

/** The locks of the browser: the names held by another tab, and what waits for them. */
function fakeLocks(held: string[]) {
  const waiting = new Map<string, () => void>()
  const request = vi.fn(async (name: string, callback: () => unknown) => {
    if (held.includes(name)) await new Promise<void>((resolve) => waiting.set(name, resolve))
    return callback()
  })
  Object.defineProperty(navigator, "locks", { value: { request }, configurable: true })
  return { request, letGo: (name: string) => waiting.get(name)?.() }
}

describe("analysis tracker", () => {
  beforeEach(() => localStorage.clear())
  afterEach(() => {
    Reflect.deleteProperty(navigator, "locks")
    vi.useRealTimers()
  })

  it("says after a reload that the analysis was interrupted, never that it goes on", async () => {
    const before = await load()
    before.getState().track(run)
    expect(before.getState().analyses).toMatchObject([{ id: "run-1", status: "running" }])

    const after = await load()
    expect(after.getState().analyses).toMatchObject([{ id: "run-1", status: "interrupted", cvId: "cv-1" }])
    // Still so after another one.
    expect((await load()).getState().analyses).toMatchObject([{ status: "interrupted" }])
  })

  it.each([
    ["ready", undefined],
    ["failed", failure],
  ] as const)("keeps an unseen end across a reload: %s", async (status, cause) => {
    const before = await load()
    before.getState().track(run)
    before.getState().settle("run-1", status, cause)

    const after = await load()
    expect(after.getState().analyses).toMatchObject([{ id: "run-1", status, failure: cause ?? null }])

    after.getState().dismiss("run-1")
    expect((await load()).getState().analyses).toEqual([])
  })

  it("says nothing of an analysis that another tab is running, until that tab goes", async () => {
    ;(await load()).getState().track(run)
    const { letGo } = fakeLocks([`${KEY}:run-1`])

    const otherTab = await load()
    expect(otherTab.getState().analyses).toEqual([])
    // What this tab writes must not lose it.
    otherTab.getState().track({ ...run, id: "run-2" })
    expect(localStorage.getItem(KEY)).toContain("run-1")

    letGo(`${KEY}:run-1`)
    await vi.waitFor(() =>
      expect(otherTab.getState().analyses).toMatchObject([
        { id: "run-1", status: "interrupted" },
        { id: "run-2", status: "running" },
      ]),
    )
  })

  it("lets the other tabs know once the analysis is over", async () => {
    const { request } = fakeLocks([])
    const tracker = await load()
    vi.useFakeTimers()
    tracker.getState().track(run)
    const released = vi.fn()
    void request.mock.results[0]!.value.then(released)

    tracker.getState().settle("run-1", "ready")
    await vi.advanceTimersByTimeAsync(2000)
    expect(released).toHaveBeenCalled()
  })

  it("leaves nothing in the browser once cleared", async () => {
    const tracker = await load()
    tracker.getState().track(run)
    tracker.getState().clear()

    expect(localStorage.getItem(KEY)).toBeNull()
    // The stream that was going on ends after the sign-out.
    tracker.getState().settle("run-1", "failed", failure)
    expect(tracker.getState().analyses).toEqual([])
    expect((await load()).getState().analyses).toEqual([])
  })
})
