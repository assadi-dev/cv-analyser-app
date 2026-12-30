import { beforeEach, describe, it, expect, vi } from "vitest"
import { act, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"

import NotFound from "@/app/not-found"
import RootError from "@/app/error"
import { AppShell } from "@/components/layout/AppShell"

const { push, signOut, route } = vi.hoisted(() => ({
  push: vi.fn(),
  signOut: vi.fn(),
  route: { pathname: "/candidatures" },
}))
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }), usePathname: () => route.pathname }))
vi.mock("@/hooks/useSignOut", () => ({ useSignOut: () => signOut }))

const user = { name: "Ada Lovelace", email: "ada@example.com", image: null }

beforeEach(() => {
  route.pathname = "/candidatures"
  push.mockReset()
  signOut.mockReset()
})

const links = (nav: HTMLElement) => within(nav).getAllByRole("link").map((link) => link.getAttribute("href"))

describe("AppShell", () => {
  it("offers to skip the navigation, first thing on the page", async () => {
    render(<AppShell user={user}>Contenu</AppShell>)
    await userEvent.tab()

    const skip = screen.getByRole("link", { name: "Aller au contenu" })
    expect(skip).toHaveFocus()
    expect(document.querySelector(skip.getAttribute("href")!)).toBe(screen.getByRole("main"))
  })

  it("tells which page is open", () => {
    render(<AppShell user={user}>Contenu</AppShell>)
    expect(screen.getByRole("link", { current: "page" })).toHaveTextContent("Candidatures")
  })

  it("marks no page when none matches", () => {
    route.pathname = "/ailleurs"
    render(<AppShell user={user}>Contenu</AppShell>)
    expect(screen.queryByRole("link", { current: "page" })).not.toBeInTheDocument()
  })

  it("keeps the same links in the side menu, which a choice closes", async () => {
    render(<AppShell user={user}>Contenu</AppShell>)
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

  it("turns the menu button into the close button, the only one", async () => {
    render(<AppShell user={user}>Contenu</AppShell>)
    const opener = screen.getByRole("button", { name: "Ouvrir le menu" })
    await userEvent.click(opener)
    const menu = await screen.findByRole("dialog", { name: "Menu" })
    const close = within(menu).getByRole("button", { name: "Fermer le menu" })
    await waitFor(() => expect(close).toHaveFocus())
    await userEvent.click(close)
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
    expect(opener).toHaveFocus()
  })

  it("signs out from the foot of the side menu", async () => {
    render(<AppShell user={user}>Contenu</AppShell>)
    await userEvent.click(screen.getByRole("button", { name: "Ouvrir le menu" }))
    const menu = await screen.findByRole("dialog", { name: "Menu" })

    await userEvent.click(within(menu).getByRole("button", { name: "Se déconnecter" }))
    expect(signOut).toHaveBeenCalledOnce()
  })

  it("closes the side menu on Escape and gives the focus back", async () => {
    render(<AppShell user={user}>Contenu</AppShell>)
    const opener = screen.getByRole("button", { name: "Ouvrir le menu" })
    await userEvent.click(opener)
    await screen.findByRole("dialog")

    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
    expect(opener).toHaveFocus()
  })

  it("gets its background once the page scrolls", () => {
    render(<AppShell user={user}>Contenu</AppShell>)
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

describe("account menu", () => {
  const openMenu = () => userEvent.click(screen.getByRole("button", { name: "Menu du compte de Ada Lovelace" }))

  it("shows the user's initials when there is no picture", () => {
    render(<AppShell user={user}>Contenu</AppShell>)
    expect(screen.getByRole("button", { name: "Menu du compte de Ada Lovelace" })).toHaveTextContent("AL")
  })

  it("says who is signed in, and signs out", async () => {
    render(<AppShell user={user}>Contenu</AppShell>)
    await openMenu()

    expect(await screen.findByRole("menu")).toHaveTextContent("ada@example.com")
    await userEvent.click(screen.getByRole("menuitem", { name: "Se déconnecter" }))
    expect(signOut).toHaveBeenCalledOnce()
  })

  it("falls back to the address for a user without a name", () => {
    render(<AppShell user={{ ...user, name: " " }}>Contenu</AppShell>)
    expect(screen.getByRole("button", { name: "Menu du compte de ada@example.com" })).toHaveTextContent("A")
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
