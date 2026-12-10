import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen } from "@testing-library/react"

// The measuring itself is covered by useVoiceLevels.test.tsx; here the hook is
// replaced to decide what it reports and to push levels in by hand.
const meter = vi.hoisted(() => ({
  status: "live" as "pending" | "live" | "unavailable",
  options: null as null | { active: boolean; bands: number; onLevels: (levels: number[]) => void },
}))
vi.mock("../../app/(dashboard)/analyser/_hooks/useVoiceLevels", () => ({
  useVoiceLevels: (options: NonNullable<typeof meter.options>) => {
    meter.options = options
    return { status: meter.status }
  },
}))

import { ChatDictationWaveform } from "../../app/(dashboard)/analyser/_components/ChatBot/ChatDictationWaveform"

function bars(container: HTMLElement) {
  return Array.from(container.querySelectorAll<HTMLElement>("[aria-hidden=true] > span"))
}

describe("ChatDictationWaveform with the voice measured", () => {
  beforeEach(() => {
    meter.status = "live"
    meter.options = null
  })

  it("measures as long as it is on screen, with one band per bar", () => {
    const { container } = render(<ChatDictationWaveform speaking={false} />)

    expect(meter.options?.active).toBe(true)
    expect(meter.options?.bands).toBe(bars(container).length)
    expect(bars(container).length).toBeGreaterThan(2)
  })

  it.each(["pending", "live"] as const)("stands its bars on the voice, not on a loop, while %s", (status) => {
    meter.status = status
    const { container } = render(<ChatDictationWaveform speaking />)

    for (const bar of bars(container)) {
      expect(bar.className).toContain("h-[calc(0.25rem_+_var(--level,0)_*_1rem)]")
      expect(bar.className).toContain("bg-[var(--color-primary)]")
      expect(bar.className).not.toContain("animate-dictation-wave")
    }
    expect(container.querySelector("[aria-hidden=true]")?.className).not.toMatch(/scale-y/)
    expect(screen.getByRole("status")).toHaveAttribute("data-mode", status)
  })

  it("rests as dots: the bars are as wide as their minimum height", () => {
    const { container } = render(<ChatDictationWaveform speaking={false} />)

    for (const bar of bars(container)) {
      expect(bar.className).toContain("w-1")
      expect(bar.className).toContain("rounded-full")
      expect(bar.className).toContain("calc(0.25rem_+_")
    }
  })

  it("gives each bar the level of its band, as the frame reports it", () => {
    const { container } = render(<ChatDictationWaveform speaking={false} />)

    meter.options?.onLevels([0, 0.25, 0.5, 0.75, 1])

    expect(bars(container).map((bar) => bar.style.getPropertyValue("--level"))).toEqual([
      "0.000",
      "0.250",
      "0.500",
      "0.750",
      "1.000",
    ])
  })

  it("follows the next frame too", () => {
    const { container } = render(<ChatDictationWaveform speaking={false} />)

    meter.options?.onLevels([1, 1, 1, 1, 1])
    meter.options?.onLevels([0.1, 0.2, 0.3, 0.4, 0.5])

    expect(bars(container).map((bar) => bar.style.getPropertyValue("--level"))).toEqual([
      "0.100",
      "0.200",
      "0.300",
      "0.400",
      "0.500",
    ])
  })

  it("ignores what the browser says about someone talking, since the levels already show it", () => {
    const { container, rerender } = render(<ChatDictationWaveform speaking={false} />)
    const silent = bars(container).map((bar) => bar.className)

    rerender(<ChatDictationWaveform speaking />)

    expect(bars(container).map((bar) => bar.className)).toEqual(silent)
  })

  it("falls back to the loop when the voice cannot be measured", () => {
    meter.status = "unavailable"
    const { container } = render(<ChatDictationWaveform speaking />)

    for (const bar of bars(container)) {
      expect(bar.className).toContain("animate-dictation-wave")
      expect(bar.className).not.toContain("h-[calc(")
    }
    expect(screen.getByRole("status")).toHaveAttribute("data-mode", "unavailable")
  })

  it("is still announced once to a screen reader", () => {
    render(<ChatDictationWaveform speaking={false} />)

    expect(screen.getByRole("status")).toHaveTextContent("Dictée en cours")
  })
})
