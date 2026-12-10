import { describe, it, expect, vi } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"

import { Modal } from "@/components/ui/Modal"

/** The dimmed area is the modal's outermost element: the one that is not its own content. */
function backdropOf(content: HTMLElement) {
  const backdrop = content.closest(".fixed")
  if (!(backdrop instanceof HTMLElement)) throw new Error("backdrop not found")
  return backdrop
}

describe("Modal", () => {
  it("closes on a click outside by default", () => {
    const onClose = vi.fn()
    render(
      <Modal open onClose={onClose} title="Titre">
        <p>Contenu</p>
      </Modal>
    )

    fireEvent.click(backdropOf(screen.getByText("Contenu")))

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it("ignores a click outside when the backdrop is locked", () => {
    const onClose = vi.fn()
    render(
      <Modal open onClose={onClose} title="Titre" lockBackdrop>
        <p>Contenu</p>
      </Modal>
    )

    fireEvent.click(backdropOf(screen.getByText("Contenu")))

    expect(onClose).not.toHaveBeenCalled()
  })

  it("still closes from the close button and Escape when the backdrop is locked", () => {
    const onClose = vi.fn()
    render(
      <Modal open onClose={onClose} title="Titre" lockBackdrop>
        <p>Contenu</p>
      </Modal>
    )

    fireEvent.click(screen.getByRole("button", { name: "Fermer" }))
    fireEvent.keyDown(document, { key: "Escape" })

    expect(onClose).toHaveBeenCalledTimes(2)
  })

  it("does not close on a click inside, locked or not", () => {
    const onClose = vi.fn()
    const { rerender } = render(
      <Modal open onClose={onClose} title="Titre">
        <p>Contenu</p>
      </Modal>
    )
    fireEvent.click(screen.getByText("Contenu"))

    rerender(
      <Modal open onClose={onClose} title="Titre" lockBackdrop>
        <p>Contenu</p>
      </Modal>
    )
    fireEvent.click(screen.getByText("Contenu"))

    expect(onClose).not.toHaveBeenCalled()
  })
})
