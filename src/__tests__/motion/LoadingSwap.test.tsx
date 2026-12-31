import { afterEach, describe, expect, it } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import LoadingSwap from "@/components/motion/LoadingSwap"

const swap = (isLoading: boolean) => (
  <LoadingSwap isLoading={isLoading} skeleton={<p>Chargement</p>}>
    <p className="arrive">Contenu</p>
  </LoadingSwap>
)

/** jsdom animates nothing: the arrival of the skeleton is where the test puts it. */
function withAnimations(animations: object[]) {
  Object.defineProperty(Element.prototype, "getAnimations", { value: () => animations, configurable: true })
}

afterEach(() => {
  Reflect.deleteProperty(Element.prototype, "getAnimations")
})

describe("LoadingSwap", () => {
  it("shows the skeleton alone while loading", () => {
    render(swap(true))
    expect(screen.getByText("Chargement")).toBeInTheDocument()
    expect(screen.queryByText("Contenu")).toBeNull()
  })

  it("never shows it when the content is already there", () => {
    render(swap(false))
    expect(screen.queryByText("Chargement")).toBeNull()
    expect(screen.getByText("Contenu").style.getPropertyValue("--avance")).toBe("")
  })

  it("puts the content under the fading skeleton, which lets clicks through", () => {
    withAnimations([])
    const { rerender } = render(swap(true))
    rerender(swap(false))
    expect(screen.getByText("Contenu")).toBeInTheDocument()

    const cover = screen.getByText("Chargement").parentElement!
    expect(cover).toHaveClass("pointer-events-none", "animate-efface")
    expect(cover).toHaveAttribute("inert")

    fireEvent.animationEnd(screen.getByText("Chargement"))
    expect(screen.getByText("Chargement")).toBeInTheDocument()
    fireEvent.animationEnd(cover)
    expect(screen.queryByText("Chargement")).toBeNull()
  })

  it("does not make what had arrived arrive again", () => {
    withAnimations([])
    const { rerender } = render(swap(true))
    rerender(swap(false))
    expect(screen.getByText("Contenu").style.getPropertyValue("--avance")).toBe("-1s")
  })

  it("goes on from where the skeleton was", () => {
    withAnimations([{ animationName: "arrive", currentTime: 90 }])
    const { rerender } = render(swap(true))
    rerender(swap(false))
    expect(screen.getByText("Contenu").style.getPropertyValue("--avance")).toBe("-90ms")
  })
})
