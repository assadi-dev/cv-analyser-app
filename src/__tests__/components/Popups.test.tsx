import { useState } from "react"
import { beforeEach, describe, it, expect, vi } from "vitest"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { Trash2 } from "lucide-react"

import { RowActionButton } from "@/app/(dashboard)/candidatures/_components/CandidaturesTable/RowActionButton"
import { UserMenu } from "@/components/layout/UserMenu"
import { Combobox } from "@/components/ui/combobox"

const { push, signOut, toastError } = vi.hoisted(() => ({ push: vi.fn(), signOut: vi.fn(), toastError: vi.fn() }))
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }))
vi.mock("@/lib/auth-client", () => ({ signOut }))
vi.mock("sonner", () => ({ toast: { error: toastError } }))

beforeEach(() => {
  push.mockReset()
  toastError.mockReset()
  signOut.mockReset().mockResolvedValue({ error: null })
})

describe("UserMenu", () => {
  const user = { name: "Ada Lovelace", email: "ada@example.com" }

  it("opens from the keyboard, and Escape gives the focus back", async () => {
    render(<UserMenu user={user} />)
    const trigger = screen.getByRole("button", { name: "Menu de Ada Lovelace" })

    await userEvent.tab()
    expect(trigger).toHaveFocus()
    await userEvent.keyboard("{Enter}")

    const item = await screen.findByRole("menuitem", { name: "Déconnexion" })
    expect(screen.getByText("ada@example.com")).toBeInTheDocument()
    await waitFor(() => expect(item).toHaveFocus())

    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument())
    expect(trigger).toHaveFocus()
  })

  it("signs out, then goes to the login page", async () => {
    render(<UserMenu user={user} />)
    await userEvent.click(screen.getByRole("button"))
    await userEvent.click(await screen.findByRole("menuitem", { name: "Déconnexion" }))

    await waitFor(() => expect(push).toHaveBeenCalledWith("/login"))
    expect(signOut).toHaveBeenCalledTimes(1)
  })

  it("stays on the page and says so when signing out fails", async () => {
    signOut.mockResolvedValue({ error: { status: 500 } })
    render(<UserMenu user={user} />)
    await userEvent.click(screen.getByRole("button"))
    await userEvent.click(await screen.findByRole("menuitem", { name: "Déconnexion" }))

    await waitFor(() => expect(toastError).toHaveBeenCalled())
    expect(push).not.toHaveBeenCalled()
  })
})

describe("RowActionButton", () => {
  it("shows its label on focus, and still acts on click", async () => {
    const onClick = vi.fn()
    render(<RowActionButton label="Supprimer" icon={Trash2} onClick={onClick} />)

    await userEvent.tab()
    expect(await screen.findByText("Supprimer")).toBeInTheDocument()

    await userEvent.click(screen.getByRole("button", { name: "Supprimer" }))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it("explains a disabled action, on hover and to a screen reader", async () => {
    render(<RowActionButton label="Voir" icon={Trash2} hint="Bientôt disponible" disabled />)
    const button = screen.getByRole("button", { name: "Voir" })
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute("aria-description", "Bientôt disponible")

    await userEvent.hover(button.parentElement!)
    expect(await screen.findByText("Bientôt disponible")).toBeInTheDocument()
  })
})

describe("Combobox", () => {
  function Field() {
    const [value, setValue] = useState("gemma")
    return <Combobox aria-label="Modèle" value={value} onChange={setValue} options={["gemma", "mistral"]} />
  }

  it("starts in the search field, accepts a value of its own, and gives the focus back", async () => {
    render(<Field />)
    const trigger = screen.getByRole("button", { name: "Modèle" })
    await userEvent.click(trigger)
    const search = await screen.findByRole("textbox")
    await waitFor(() => expect(search).toHaveFocus())

    await userEvent.clear(search)
    await userEvent.type(search, "mon-modele{Enter}")

    expect(trigger).toHaveTextContent("mon-modele")
    await waitFor(() => expect(screen.queryByRole("textbox")).not.toBeInTheDocument())
    expect(trigger).toHaveFocus()
  })

  it("picks an option of the list", async () => {
    render(<Field />)
    await userEvent.click(screen.getByRole("button", { name: "Modèle" }))
    await userEvent.clear(await screen.findByRole("textbox"))
    await userEvent.click(await screen.findByRole("button", { name: "mistral" }))
    expect(screen.getByRole("button", { name: "Modèle" })).toHaveTextContent("mistral")
  })
})
