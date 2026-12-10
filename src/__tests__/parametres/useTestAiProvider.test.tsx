import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import type { ReactNode } from "react"
import { renderHook, act } from "@testing-library/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"

vi.mock("../../app/(dashboard)/parametres/_api/ai-provider.api", () => ({
  testAiProvider: vi.fn(),
}))

const toast = { error: vi.fn(), success: vi.fn() }
vi.mock("@/hooks/useToast", () => ({ useToast: () => toast }))

import { testAiProvider } from "../../app/(dashboard)/parametres/_api/ai-provider.api"
import {
  TEST_COOLDOWN_MS,
  useTestAiProvider,
} from "../../app/(dashboard)/parametres/_hooks/useTestAiProvider"

const testProvider = vi.mocked(testAiProvider)

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={new QueryClient({ defaultOptions: { mutations: { retry: false } } })}>
    {children}
  </QueryClientProvider>
)

const okResult = { success: true, provider: "openai", model: "gpt-4o", message: "ok", latency_ms: 120 }

/** Moves the fake clock by `ms`, letting promises and React settle on the way. */
const elapse = (ms: number) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(ms)
  })

describe("useTestAiProvider", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // Fully fake time: a real clock running alongside would blur the 2s boundary.
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it("is available at first", () => {
    const { result } = renderHook(() => useTestAiProvider(), { wrapper })

    expect(result.current.isCoolingDown).toBe(false)
  })

  it("stays locked for 2 seconds after a successful test, then frees the button", async () => {
    testProvider.mockResolvedValue(okResult)
    const { result } = renderHook(() => useTestAiProvider(), { wrapper })

    act(() => result.current.mutate())
    await elapse(0)

    expect(result.current.isSuccess).toBe(true)
    expect(result.current.isCoolingDown).toBe(true)

    await elapse(TEST_COOLDOWN_MS - 1)
    expect(result.current.isCoolingDown).toBe(true)

    await elapse(1)
    expect(result.current.isCoolingDown).toBe(false)
  })

  it("frees the button after a failed test too, instead of leaving it locked", async () => {
    testProvider.mockRejectedValue(new Error("network down"))
    const { result } = renderHook(() => useTestAiProvider(), { wrapper })

    act(() => result.current.mutate())
    await elapse(0)

    expect(result.current.isError).toBe(true)
    expect(toast.error).toHaveBeenCalledWith("Impossible de tester la connexion")
    expect(result.current.isCoolingDown).toBe(true)

    await elapse(TEST_COOLDOWN_MS)
    expect(result.current.isCoolingDown).toBe(false)
  })

  it("counts the 2 seconds from the end of the test, not from its start", async () => {
    let finish: (value: typeof okResult) => void = () => {}
    testProvider.mockReturnValue(new Promise((resolve) => (finish = resolve)))
    const { result } = renderHook(() => useTestAiProvider(), { wrapper })

    act(() => result.current.mutate())
    // A slow test: well past 2s before the provider answers.
    await elapse(5000)
    expect(result.current.isCoolingDown).toBe(true)

    finish(okResult)
    await elapse(0)
    expect(result.current.isSuccess).toBe(true)
    expect(result.current.isCoolingDown).toBe(true)

    await elapse(TEST_COOLDOWN_MS)
    expect(result.current.isCoolingDown).toBe(false)
  })

  it("restarts the 2 seconds when a new test ends before the previous cooldown", async () => {
    testProvider.mockResolvedValue(okResult)
    const { result } = renderHook(() => useTestAiProvider(), { wrapper })

    act(() => result.current.mutate())
    await elapse(1500)
    // Still cooling down: a second run (e.g. triggered programmatically) must not
    // be cut short by the first run's timer.
    act(() => result.current.mutate())
    await elapse(0)
    await elapse(TEST_COOLDOWN_MS - 1)
    expect(result.current.isCoolingDown).toBe(true)

    await elapse(1)
    expect(result.current.isCoolingDown).toBe(false)
  })
})
