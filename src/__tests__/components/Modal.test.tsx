import { useState } from "react"
import { describe, it, expect, vi } from "vitest"
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react"

import { Modal, ModalDescription } from "@/components/ui/Modal"

type Options = Partial<React.ComponentProps<typeof Modal>>

function setup(options: Options = {}) {
  const onClose = vi.fn()
  render(
    <Modal open onClose={onClose} title="Titre" {...options}>
      {options.children ?? <p>Contenu</p>}
    </Modal>
  )
  return onClose
}

/** A real press: Base UI listens to the whole sequence, not to the click alone. */
function pressOutside() {
  const backdrop = document.querySelector('[data-slot="modal-backdrop"]')
  if (!backdrop) throw new Error("backdrop not found")
  fireEvent.pointerDown(backdrop, { pointerType: "mouse", button: 0 })
  fireEvent.mouseDown(backdrop, { button: 0 })
  fireEvent.pointerUp(backdrop, { pointerType: "mouse", button: 0 })
  fireEvent.mouseUp(backdrop, { button: 0 })
  fireEvent.click(backdrop, { button: 0 })
}

function pressEscape() {
  fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" })
}

/** Base UI arms its outside press on the next tick. */
const settle = () => act(() => new Promise((resolve) => setTimeout(resolve, 20)))

describe("Modal", () => {
  it("is a dialog named after its title", () => {
    setup()
    expect(screen.getByRole("dialog", { name: "Titre" })).toBeInTheDocument()
  })

  it("is an alertdialog that reads its description out when it asks a question", () => {
    setup({ alert: true, children: <ModalDescription>Irréversible.</ModalDescription> })
    expect(screen.getByRole("alertdialog", { name: "Titre" })).toHaveAccessibleDescription("Irréversible.")
  })

  it("closes on a click outside and on Escape by default", async () => {
    const onClose = setup()
    await settle()

    pressOutside()
    expect(onClose).toHaveBeenCalledTimes(1)

    pressEscape()
    expect(onClose).toHaveBeenCalledTimes(2)
  })

  it("ignores a click outside and Escape when locked, not its close button", async () => {
    const onClose = setup({ locked: true })
    await settle()

    pressOutside()
    pressEscape()
    expect(onClose).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole("button", { name: "Fermer" }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it("waits for an answer to a question: Escape is a no, a click outside is nothing", async () => {
    const onClose = setup({ alert: true })
    await settle()

    pressOutside()
    expect(onClose).not.toHaveBeenCalled()

    pressEscape()
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it("does not close on a click inside", async () => {
    const onClose = setup()
    await settle()
    fireEvent.click(screen.getByText("Contenu"))
    expect(onClose).not.toHaveBeenCalled()
  })

  it("starts on the first field, else on the first answer", async () => {
    setup({ children: <input aria-label="Ville" />, footer: <button>Annuler</button> })
    await waitFor(() => expect(screen.getByLabelText("Ville")).toHaveFocus())
  })

  it("starts on the first answer when there is nothing to fill in", async () => {
    setup({ footer: <><button>Annuler</button><button>Supprimer</button></> })
    await waitFor(() => expect(screen.getByRole("button", { name: "Annuler" })).toHaveFocus())
  })

  // The two ways the app opens a modal: always mounted, or mounted on demand.
  it.each(["kept mounted", "unmounted"])("gives the focus back to what opened it (%s)", async (mode) => {
    function Page() {
      const [open, setOpen] = useState(false)
      return (
        <>
          <button onClick={() => setOpen(true)}>Ouvrir</button>
          {(open || mode === "kept mounted") && (
            <Modal open={open} onClose={() => setOpen(false)} title="Titre">
              <input aria-label="Ville" />
            </Modal>
          )}
        </>
      )
    }
    render(<Page />)
    const opener = screen.getByRole("button", { name: "Ouvrir" })
    opener.focus()
    fireEvent.click(opener)
    await waitFor(() => expect(screen.getByLabelText("Ville")).toHaveFocus())

    pressEscape()

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
    await waitFor(() => expect(opener).toHaveFocus())
  })
})
