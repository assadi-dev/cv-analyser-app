import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"

import { Button } from "@/components/ui/Button"

describe("Button", () => {
  it("gives the outline variant a border, not just a border colour", () => {
    // `border-contour` only sets the colour: without the `border` width the
    // outline button had no visible outline at all.
    render(<Button variant="outline">Suggestion</Button>)

    expect(screen.getByRole("button", { name: "Suggestion" })).toHaveClass("border", "border-contour")
  })
})
