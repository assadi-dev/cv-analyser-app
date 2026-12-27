import { afterEach, describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import { useReducedMotionConfig } from "motion/react"
import { MotionProvider } from "@/components/providers/MotionProvider"

function Probe() {
  return <p>{useReducedMotionConfig() ? "réduit" : "complet"}</p>
}

/** jsdom has no matchMedia: motion reads the system setting through it. */
function systemPrefersReducedMotion(matches: boolean) {
  vi.stubGlobal("matchMedia", () => ({
    matches,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
  }))
}

describe("MotionProvider", () => {
  afterEach(() => vi.unstubAllGlobals())

  it("follows the system's reduced-motion setting", () => {
    systemPrefersReducedMotion(true)
    render(<MotionProvider><Probe /></MotionProvider>)

    expect(screen.getByText("réduit")).toBeInTheDocument()
  })
})
