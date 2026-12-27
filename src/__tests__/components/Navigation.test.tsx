import { afterEach, beforeEach, describe, it, expect, vi } from "vitest"
import { act, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import NotFound from "@/app/not-found"
import RootError from "@/app/error"
import { DataSection } from "@/app/(dashboard)/parametres/_components/DataSection"
import { AppShell } from "@/components/layout/AppShell"

const { push, signOut, toastError, route } = vi.hoisted(() => ({
  push: vi.fn(),
  signOut: vi.fn(),
  toastError: vi.fn(),
  route: { pathname: "/candidatures" },
}))
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }), usePathname: () => route.pathname }))
vi.mock("@/lib/auth-client", () => ({ signOut }))
vi.mock("sonner", () => ({ toast: { error: toastError } }))

beforeEach(() => {
  route.pathname = "/candidatures"
  push.mockReset()
  toastError.mockReset()
  signOut.mockReset().mockResolvedValue({ error: null })
})

const links = (nav: HTMLElement) => within(nav).getAllByRole("link").map((link) => link.getAttribute("href"))

describe("AppShell", () => {
  it("offers to skip the navigation, first thing on the page", async () => {
    render(<AppShell>Contenu</AppShell>)
    await userEvent.tab()

    const skip = screen.getByRole("link", { name: "Aller au contenu" })
    expect(skip).toHaveFocus()
    expect(document.querySelector(skip.getAttribute("href")!)).toBe(screen.getByRole("main"))
  })

  it("tells which page is open", () => {
    render(<AppShell>Contenu</AppShell>)
    expect(screen.getByRole("link", { current: "page" })).toHaveTextContent("Candidatures")
  })

  it("marks no page when none matches", () => {
    route.pathname = "/ailleurs"
    render(<AppShell>Contenu</AppShell>)
    expect(screen.queryByRole("link", { current: "page" })).not.toBeInTheDocument()
  })

  it("keeps the same links in the side menu, which a choice closes", async () => {
    render(<AppShell>Contenu</AppShell>)
    const bar = links(screen.getByRole("navigation"))
    await userEvent.click(screen.getByRole("button", { name: "Ouvrir le menu" }))

    const menu = await screen.findByRole("dialog", { name: "Menu" })
    expect(links(within(menu).getByRole("navigation"))).toEqual(bar)
    expect(bar).toEqual(["/dashboard", "/analyser", "/candidatures", "/parametres"])

    const target = within(menu).getByRole("link", { name: "Analyser" })
    // jsdom cannot navigate.
    target.addEventListener("click", (event) => event.preventDefault())
    await userEvent.click(target)
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
  })

  it("closes the side menu on Escape and gives the focus back", async () => {
    render(<AppShell>Contenu</AppShell>)
    const opener = screen.getByRole("button", { name: "Ouvrir le menu" })
    await userEvent.click(opener)
    await screen.findByRole("dialog")

    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
    expect(opener).toHaveFocus()
  })

  it("gets its background once the page scrolls", () => {
    render(<AppShell>Contenu</AppShell>)
    const hidden = "before:-translate-y-[calc(100%+2px)]"
    expect(screen.getByRole("banner")).toHaveClass(hidden)

    act(() => {
      Object.defineProperty(window, "scrollY", { value: 40, configurable: true })
      window.dispatchEvent(new Event("scroll"))
    })
    expect(screen.getByRole("banner")).not.toHaveClass(hidden)
    Object.defineProperty(window, "scrollY", { value: 0, configurable: true })
  })
})

describe("ways out", () => {
  it("leads out of a page that does not exist", () => {
    render(<NotFound />)
    expect(screen.getByRole("heading", { level: 1, name: "Cette page n'existe pas" })).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Aller au dashboard" })).toHaveAttribute("href", "/dashboard")
    expect(screen.getByRole("link", { name: "Voir mes candidatures" })).toHaveAttribute("href", "/candidatures")
  })

  it("leads out of a broken page, without showing the error itself", () => {
    render(<RootError error={new Error("secret interne")} />)
    expect(screen.getByRole("alert")).toHaveTextContent("Cette page a rencontré un problème")
    expect(screen.getByRole("button", { name: "Recharger la page" })).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Aller au dashboard" })).toHaveAttribute("href", "/dashboard")
    expect(screen.queryByText(/secret interne/)).not.toBeInTheDocument()
  })
})

describe("signing out, from the settings", () => {
  const assign = vi.fn()
  beforeEach(() => {
    assign.mockClear()
    vi.stubGlobal("location", { assign })
  })
  afterEach(() => vi.unstubAllGlobals())

  it("loads the login page afresh", async () => {
    render(<DataSection onDeleteAccountRequest={vi.fn()} />)
    await userEvent.click(screen.getByRole("button", { name: "Déconnexion" }))
    await waitFor(() => expect(assign).toHaveBeenCalledWith("/login"))
    expect(signOut).toHaveBeenCalledTimes(1)
  })

  it("stays on the page and says so when it fails", async () => {
    signOut.mockResolvedValue({ error: { status: 500 } })
    render(<DataSection onDeleteAccountRequest={vi.fn()} />)
    await userEvent.click(screen.getByRole("button", { name: "Déconnexion" }))
    await waitFor(() => expect(toastError).toHaveBeenCalled())
    expect(assign).not.toHaveBeenCalled()
  })
})
