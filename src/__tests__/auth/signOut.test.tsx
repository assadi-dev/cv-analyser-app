import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { render, renderHook } from "@testing-library/react"

const { signOut } = vi.hoisted(() => ({ signOut: vi.fn() }))
vi.mock("@/lib/auth-client", () => ({ signOut }))
vi.mock("@/hooks/useToast", () => ({ useToast: () => ({ error: vi.fn() }) }))

import { ForgetAnalyses } from "@/app/(auth)/_components/ForgetAnalyses"
import { useSignOut } from "@/hooks/useSignOut"
import { TRACKER_STORAGE, useAnalysisTracker } from "@/store/analysisTracker.store"

const kept = () => localStorage.getItem(TRACKER_STORAGE)

describe("what the browser keeps of the analyses", () => {
  beforeEach(() => {
    vi.stubGlobal("location", { ...window.location, assign: vi.fn() })
    useAnalysisTracker.getState().track({ id: "run-1", candidatureId: null, cvId: "cv-1" })
    expect(kept()).toContain("run-1")
  })
  afterEach(() => {
    useAnalysisTracker.getState().clear()
    vi.unstubAllGlobals()
  })

  it("goes with the session when the user signs out", async () => {
    signOut.mockResolvedValue({ error: null })
    await renderHook(() => useSignOut()).result.current()
    expect(kept()).toBeNull()
    expect(window.location.assign).toHaveBeenCalledWith("/login")
  })

  it("stays when the sign-out fails", async () => {
    signOut.mockResolvedValue({ error: new Error("offline") })
    await renderHook(() => useSignOut()).result.current()
    expect(kept()).toContain("run-1")
  })

  it("goes when the login page shows, however the session ended", () => {
    render(<ForgetAnalyses />)
    expect(kept()).toBeNull()
  })
})
