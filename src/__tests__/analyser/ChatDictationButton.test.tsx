import { describe, it, expect, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { ChatDictationButton } from "../../app/(dashboard)/analyser/_components/ChatBot/ChatDictationButton"

describe("ChatDictationButton", () => {
  it("is named after what a click does: dictate, then stop", () => {
    const { rerender } = render(<ChatDictationButton listening={false} onToggle={() => {}} />)
    expect(screen.getByRole("button", { name: "Dicter votre question" })).toBeInTheDocument()

    rerender(<ChatDictationButton listening onToggle={() => {}} />)
    expect(screen.getByRole("button", { name: "Arrêter la dictée" })).toBeInTheDocument()
  })

  it("asks to toggle on a click, and never submits the form it sits in", async () => {
    const onToggle = vi.fn()
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault())
    render(
      <form onSubmit={onSubmit}>
        <ChatDictationButton listening={false} onToggle={onToggle} />
      </form>,
    )

    await userEvent.click(screen.getByRole("button"))

    expect(onToggle).toHaveBeenCalledOnce()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it("does nothing when disabled", async () => {
    const onToggle = vi.fn()
    render(<ChatDictationButton listening={false} onToggle={onToggle} disabled />)

    await userEvent.click(screen.getByRole("button"))

    expect(onToggle).not.toHaveBeenCalled()
  })

  it("takes the brand colour while it listens, and leaves the movement to the waveform", () => {
    const { rerender } = render(<ChatDictationButton listening={false} onToggle={() => {}} />)
    const idle = screen.getByRole("button").className
    expect(idle).not.toContain("--color-primary")

    rerender(<ChatDictationButton listening onToggle={() => {}} />)
    const active = screen.getByRole("button")
    expect(active.className).toContain("bg-[var(--color-primary-light)]!")
    expect(active.className).toContain("text-[var(--color-primary)]")
    expect(active.className).not.toContain("animate-pulse")
  })
})
