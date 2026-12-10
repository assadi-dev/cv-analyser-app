import { describe, it, expect, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { ChatContextButton } from "../../app/(dashboard)/analyser/_components/ChatBot/ChatContextButton"
import type { ChatContextApiResponse } from "../../app/(dashboard)/analyser/_types/api"

const context: ChatContextApiResponse = {
  conversation_id: "c1",
  provider: "ollama",
  model: "gemma4:e4b",
  context_window: 100_000,
  used_tokens: 16_000,
  usage_percent: 16,
}

function renderButton(props: Partial<React.ComponentProps<typeof ChatContextButton>> = {}) {
  const onClick = vi.fn()
  const { container } = render(<ChatContextButton context={context} isLoading={false} onClick={onClick} {...props} />)
  const ring = container.querySelector("[data-slot=context-ring]")!
  const progress = ring.querySelectorAll("circle")[1]!
  return { onClick, ring, progress }
}

/** The part of the circle drawn, as a share of its circumference. */
function drawnShare(progress: Element): number {
  const [drawn, whole] = progress.getAttribute("stroke-dasharray")!.split(" ").map(Number) as [number, number]
  return (drawn / whole) * 100
}

describe("ChatContextButton", () => {
  it("is named after the share used, for a screen reader and the tooltip", () => {
    renderButton()

    const button = screen.getByRole("button", { name: "Fenêtre de contexte : 16 % utilisé" })
    expect(button).toHaveAttribute("title", "Fenêtre de contexte : 16 % utilisé")
    expect(button).toHaveAttribute("aria-haspopup", "dialog")
  })

  it("calls back on click", async () => {
    const { onClick } = renderButton()

    await userEvent.click(screen.getByRole("button"))

    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it("draws the share used as part of the ring", () => {
    const { progress } = renderButton()

    expect(drawnShare(progress)).toBeCloseTo(16, 5)
  })

  it("draws a full ring, not more, past the window", () => {
    const { progress } = renderButton({ context: { ...context, usage_percent: 180 } })

    expect(drawnShare(progress)).toBeCloseTo(100, 5)
  })

  it("draws no share when the window is unknown, and is named after the tokens used", () => {
    const { progress } = renderButton({ context: { ...context, context_window: null, usage_percent: null, used_tokens: 5_200 } })

    expect(drawnShare(progress)).toBe(0)
    expect(screen.getByRole("button", { name: "Fenêtre de contexte : 5.2K utilisés" })).toBeInTheDocument()
  })

  it.each([
    [10, "stroke-primary"],
    [80, "stroke-warning-text"],
    [95, "stroke-danger"],
  ])("at %i %% the ring uses %s", (percent, stroke) => {
    const { progress } = renderButton({ context: { ...context, usage_percent: percent } })

    expect(progress).toHaveClass(stroke)
  })

  it("pulses while the first figure loads", () => {
    const { ring } = renderButton({ context: undefined, isLoading: true })

    expect(ring).toHaveClass("animate-pulse")
    expect(screen.getByRole("button", { name: "Fenêtre de contexte" })).toBeInTheDocument()
  })
})
