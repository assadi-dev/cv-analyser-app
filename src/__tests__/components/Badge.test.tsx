import { render, screen } from "@testing-library/react"
import { describe, it, expect } from "vitest"
import { Badge } from "@/components/ui/Badge"

describe("Badge", () => {
  it("renders children", () => {
    render(<Badge>Hello</Badge>)
    expect(screen.getByText("Hello")).toBeInTheDocument()
  })

  it("renders with dot when dot=true", () => {
    const { container } = render(<Badge dot variant="success">Active</Badge>)
    const dot = container.querySelector("span > span")
    expect(dot).toBeInTheDocument()
  })
})
