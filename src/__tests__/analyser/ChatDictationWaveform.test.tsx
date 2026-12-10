import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { ChatDictationWaveform } from "../../app/(dashboard)/analyser/_components/ChatBot/ChatDictationWaveform"

// jsdom computes no CSS, so these pin the classes that carry the look. What they
// produce (bars moving out of step, squashed when silent, still under reduced
// motion) was checked in a real browser.
function bars(container: HTMLElement) {
  return Array.from(container.querySelectorAll<HTMLElement>("[aria-hidden=true] > span"))
}

describe("ChatDictationWaveform", () => {
  it("is announced once to a screen reader, and its bars are left out", () => {
    const { container } = render(<ChatDictationWaveform speaking={false} />)

    expect(screen.getByRole("status")).toHaveTextContent("Dictée en cours")
    expect(container.querySelector("[aria-hidden=true]")).toBeInTheDocument()
  })

  it("is squashed while nobody talks and released while someone does", () => {
    const { container, rerender } = render(<ChatDictationWaveform speaking={false} />)
    const group = container.querySelector<HTMLElement>("[aria-hidden=true]")!

    expect(group).toHaveClass("scale-y-25")
    expect(screen.getByRole("status")).toHaveAttribute("data-speaking", "false")

    rerender(<ChatDictationWaveform speaking />)

    expect(group).toHaveClass("scale-y-100")
    expect(group).not.toHaveClass("scale-y-25")
    expect(screen.getByRole("status")).toHaveAttribute("data-speaking", "true")
  })

  it("eases the change between the two, unless motion is reduced", () => {
    const { container } = render(<ChatDictationWaveform speaking={false} />)

    const group = container.querySelector<HTMLElement>("[aria-hidden=true]")!
    expect(group).toHaveClass("transition-transform", "motion-reduce:transition-none")
  })

  it("moves its bars out of step, each one at its own height, in the brand colour", () => {
    const { container } = render(<ChatDictationWaveform speaking />)

    const all = bars(container)
    expect(all.length).toBeGreaterThan(2)
    for (const bar of all) {
      expect(bar).toHaveClass("animate-dictation-wave", "bg-[var(--color-primary)]")
    }
    const delays = all.map((bar) => bar.className.match(/\[animation-delay:[^\]]+\]/)?.[0])
    expect(delays.every(Boolean)).toBe(true)
    expect(new Set(delays).size).toBe(all.length)
    expect(new Set(all.map((bar) => bar.className.match(/\bh-\d\b/)?.[0])).size).toBeGreaterThan(1)
  })

  it("keeps its shape and stops moving when motion is reduced", () => {
    const { container } = render(<ChatDictationWaveform speaking />)

    for (const bar of bars(container)) {
      expect(bar).toHaveClass("motion-reduce:animate-none")
    }
  })
})
