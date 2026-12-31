import { afterEach, describe, expect, it } from "vitest"
import { render, screen, waitFor } from "@testing-library/react"
import CountUp from "@/components/motion/CountUp"

const figure = () => Number(screen.getByTestId("score").textContent)
const score = (value: number) => (
  <p data-testid="score">
    <CountUp value={value} />
  </p>
)

afterEach(() => {
  Reflect.deleteProperty(Element.prototype, "getAnimations")
})

describe("CountUp", () => {
  it("shows the value at once where nothing can move", () => {
    render(score(78))
    expect(figure()).toBe(78)
  })

  it("counts up to the value, then on to the next one, and not again for the same", async () => {
    Object.defineProperty(Element.prototype, "getAnimations", { value: () => [], configurable: true })
    const { rerender } = render(score(60))
    expect(figure()).toBe(0)
    await waitFor(() => expect(figure()).toBeGreaterThan(0))
    await waitFor(() => expect(figure()).toBe(60), { timeout: 2000 })

    rerender(score(60))
    expect(figure()).toBe(60)
    rerender(score(80))
    expect(figure()).toBeLessThan(80)
    await waitFor(() => expect(figure()).toBe(80), { timeout: 2000 })
  })
})
