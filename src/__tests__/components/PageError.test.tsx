import { describe, expect, it, vi } from "vitest"
import { render, screen } from "@testing-library/react"

vi.mock("@/lib/logger", () => ({ logError: vi.fn() }))

import { PageError } from "@/components/layout/PageError"

const PROBLEM = new Error("boom")

describe("PageError", () => {
  it("says what happened, then how to get out, each in turn", () => {
    render(<PageError error={PROBLEM} />)
    expect(screen.getByRole("alert")).toBeInTheDocument()
    expect(screen.getByRole("heading", { level: 1 })).toHaveClass("monte", "rang-2")
    expect(screen.getByText(/^Rechargez-la/)).toHaveClass("monte", "rang-4")
    // The row of the buttons says how each comes in.
    expect(screen.getByRole("button", { name: "Recharger la page" }).parentElement).toHaveClass("*:monte")
    expect(screen.getByRole("link", { name: "Aller au dashboard" })).toHaveAttribute("href", "/dashboard")
  })

  it("does not play again when it is drawn again", () => {
    const { rerender } = render(<PageError error={PROBLEM} />)
    const heading = screen.getByRole("heading")
    rerender(<PageError error={PROBLEM} />)
    expect(screen.getByRole("heading")).toBe(heading)
  })
})
