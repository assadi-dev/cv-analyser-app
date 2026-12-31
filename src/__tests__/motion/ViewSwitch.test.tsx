import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import ViewSwitch from "@/components/motion/ViewSwitch"

const show = (view: string) => (
  <ViewSwitch view={view}>
    <p>{view}</p>
  </ViewSwitch>
)

describe("ViewSwitch", () => {
  it("lets the first view come with the page, then fades each new one in", () => {
    const { rerender } = render(show("list"))
    expect(screen.getByText("list").parentElement).not.toHaveClass("animate-parait")

    rerender(show("board"))
    expect(screen.getByText("board").parentElement).toHaveClass("animate-parait")
    rerender(show("list"))
    expect(screen.getByText("list").parentElement).toHaveClass("animate-parait")
  })

  it("does not play again when the same view is drawn again", () => {
    const { rerender } = render(show("list"))
    rerender(show("board"))
    const element = screen.getByText("board").parentElement
    rerender(show("board"))
    expect(screen.getByText("board").parentElement).toBe(element)
  })
})
