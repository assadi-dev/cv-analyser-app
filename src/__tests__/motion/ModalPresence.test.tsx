import { useState } from "react"
import { afterEach, describe, expect, it } from "vitest"
import { act, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import ModalPresence from "@/components/motion/ModalPresence"
import { Modal } from "@/components/ui/Modal"

function Question({ onClose }: { onClose: () => void }) {
  return (
    <Modal open title="Une question" onClose={onClose}>
      <input aria-label="Réponse" />
    </Modal>
  )
}

function Page() {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <>
      <button onClick={() => setIsOpen(true)}>Ouvrir</button>
      <ModalPresence>{isOpen && <Question onClose={() => setIsOpen(false)} />}</ModalPresence>
    </>
  )
}

afterEach(() => {
  Reflect.deleteProperty(Element.prototype, "getAnimations")
})

describe("ModalPresence", () => {
  it("lets the modal close before it goes", async () => {
    let finish = () => {}
    const finished = new Promise<void>((resolve) => (finish = resolve))
    render(<Page />)
    await userEvent.click(screen.getByRole("button", { name: "Ouvrir" }))
    await screen.findByRole("dialog")

    Object.defineProperty(Element.prototype, "getAnimations", { value: () => [{ finished }], configurable: true })
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(document.querySelector("[data-slot=modal]")).toHaveAttribute("data-closed"))
    expect(document.querySelector("[data-slot=modal]")).toBeInTheDocument()

    Object.defineProperty(Element.prototype, "getAnimations", { value: () => [], configurable: true })
    await act(async () => finish())
    await waitFor(() => expect(document.querySelector("[data-slot=modal]")).toBeNull())
    expect(screen.getByRole("button", { name: "Ouvrir" })).toHaveFocus()
  })

  it("starts afresh when it is opened again", async () => {
    render(<Page />)
    await userEvent.click(screen.getByRole("button", { name: "Ouvrir" }))
    await userEvent.type(await screen.findByLabelText("Réponse"), "oui")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await userEvent.click(screen.getByRole("button", { name: "Ouvrir" }))
    expect(await screen.findByLabelText("Réponse")).toHaveValue("")
  })
})
