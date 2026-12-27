import { describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"

import { Button } from "@/components/ui/Button"

describe("Button", () => {
  it("gives the outline variant a border, not just a border colour", () => {
    // `border-contour` only sets the colour: without a border width the
    // outline button had no visible outline at all.
    render(<Button variant="outline">Suggestion</Button>)

    expect(screen.getByRole("button", { name: "Suggestion" })).toHaveClass("border-2", "border-contour")
  })

  it.each([undefined, false, true])("is disabled while loading, even with disabled={%s}", (disabled) => {
    const onClick = vi.fn()
    render(<Button loading disabled={disabled} onClick={onClick}>Enregistrer</Button>)
    const button = screen.getByRole("button", { name: "Enregistrer" })

    fireEvent.click(button)

    expect(button).toBeDisabled()
    expect(button).toHaveAttribute("aria-busy", "true")
    expect(onClick).not.toHaveBeenCalled()
  })

  it("does not send a form twice while the first sending is running", () => {
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault())
    const form = (loading: boolean) => (
      <form onSubmit={onSubmit}>
        <Button type="submit" loading={loading} disabled={false}>Enregistrer</Button>
      </form>
    )
    const { rerender } = render(form(false))
    fireEvent.click(screen.getByRole("button"))
    rerender(form(true))
    fireEvent.click(screen.getByRole("button"))

    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  it.each(["primary", "secondary", "ghost", "danger", "outline"] as const)("keeps the %s variant, raised", (variant) => {
    render(<Button variant={variant}>Action</Button>)

    expect(screen.getByRole("button").className).toMatch(/\[--relief:var\(--relief-/)
  })

  it.each(["sm", "md", "lg", "icon", "icon-sm", "icon-xs"] as const)("offers 44px under the finger in size %s", (size) => {
    render(<Button size={size}>A</Button>)

    expect(screen.getByRole("button").className).toMatch(/(^|\s|doigt:)(h-11|h-13|size-11|zone-tactile)(\s|$)/)
  })
})
