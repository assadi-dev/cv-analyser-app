import { act, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { ResultExample } from "@/app/(auth)/_components/ResultExample"
import { SLOGAN_DURATION } from "@/app/(auth)/_components/RotatingSlogan"
import { APP_SLOGANS } from "@/lib/app-name"

/** Stands for the film: breaks when a test says so. */
const film = vi.hoisted(() => ({ isBroken: false }))

vi.mock("@/app/(auth)/_components/example/scenes/DashboardScene", () => ({
  DashboardScene: () => {
    if (film.isBroken) throw new Error("broken film")
    return null
  },
}))

/** A wide screen without a wish for less motion, or not. The page can be told that it changed. */
function screenAllowsMotion(matches: boolean) {
  const query = Object.assign(new EventTarget(), { matches })
  vi.stubGlobal("matchMedia", vi.fn(() => query))
  return (next: boolean) => {
    query.matches = next
    query.dispatchEvent(new Event("change"))
  }
}

const still = () => screen.getByTestId("still-example")
const pauseButton = () => screen.findByRole("button", { name: "Mettre l'animation en pause" })

/** The slogan that can be seen. */
const shownSlogan = () => screen.getByRole("heading", { level: 2 }).querySelector("[data-active=true]")?.textContent?.trim()
const wait = (delay: number) => act(() => vi.advanceTimersByTimeAsync(delay))

describe("ResultExample", () => {
  beforeEach(() => {
    film.isBroken = false
    vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} })
    // jsdom lays nothing out, and Remotion waits for a size.
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(576)
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(362)
    vi.spyOn(Element.prototype, "getClientRects").mockReturnValue([new DOMRect(0, 0, 576, 362)] as unknown as DOMRectList)
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 576, 362))
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it("puts the film over the still card, which screen readers go on reading", async () => {
    screenAllowsMotion(true)
    render(<ResultExample />)

    await pauseButton()
    await waitFor(() => expect(still()).toHaveClass("opacity-0"))
    expect(screen.getAllByText("5 demandes sur 8 couvertes")).toHaveLength(2)
    expect(still()).toHaveTextContent("5 demandes sur 8 couvertes")
    expect(still()).toHaveTextContent("78 %")
    expect(still().closest("[aria-hidden]")).toBeNull()
    expect(screen.getByText("Parlons de votre CV").closest("[aria-hidden=true]")).not.toBeNull()
    // Nothing to click in the film.
    expect(screen.getAllByRole("button")).toHaveLength(1)
  })

  it("pauses and plays again, from the keyboard", async () => {
    screenAllowsMotion(true)
    render(<ResultExample />)
    await pauseButton()

    await userEvent.tab()
    await userEvent.keyboard("{Enter}")
    const play = await screen.findByRole("button", { name: "Relancer l'animation" })
    expect(play).toHaveFocus()

    await userEvent.keyboard("{Enter}")
    expect(await pauseButton()).toHaveFocus()
  })

  it("shows the two slogans in turn, and stops them with the film", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    screenAllowsMotion(true)
    render(<ResultExample />)
    const pause = await pauseButton()
    expect(screen.getByRole("complementary")).toHaveAccessibleName(APP_SLOGANS.join(" "))
    expect(shownSlogan()).toBe(APP_SLOGANS[0])

    await wait(SLOGAN_DURATION)
    expect(shownSlogan()).toBe(APP_SLOGANS[1])
    await wait(SLOGAN_DURATION)
    expect(shownSlogan()).toBe(APP_SLOGANS[0])

    act(() => pause.click())
    await screen.findByRole("button", { name: "Relancer l'animation" })
    await wait(SLOGAN_DURATION * 2)
    expect(shownSlogan()).toBe(APP_SLOGANS[0])
  })

  it("keeps the still card alone on a small screen, or when less motion is asked for", async () => {
    screenAllowsMotion(false)
    render(<ResultExample />)

    await act(async () => {})
    expect(vi.mocked(window.matchMedia)).toHaveBeenCalledWith("(min-width: 64rem) and (prefers-reduced-motion: no-preference)")
    expect(still()).not.toHaveClass("opacity-0")
    expect(screen.queryByRole("button")).not.toBeInTheDocument()
    expect(shownSlogan()).toBe(APP_SLOGANS[0])
  })

  it("goes back to the still card when less motion is asked for on the way", async () => {
    const change = screenAllowsMotion(true)
    render(<ResultExample />)
    await waitFor(() => expect(still()).toHaveClass("opacity-0"))

    act(() => change(false))
    expect(still()).not.toHaveClass("opacity-0")
    expect(screen.queryByRole("button")).not.toBeInTheDocument()
  })

  it("keeps the still card when the film breaks", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {})
    film.isBroken = true
    screenAllowsMotion(true)
    render(<ResultExample />)

    await waitFor(() => expect(console.error).toHaveBeenCalled())
    expect(still()).not.toHaveClass("opacity-0")
    expect(screen.queryByRole("button")).not.toBeInTheDocument()
    expect(screen.queryByText(/broken film/)).not.toBeInTheDocument()
  })
})
