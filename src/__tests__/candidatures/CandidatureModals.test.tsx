import { describe, it, expect, vi } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"

import { AddCandidatureModal } from "@/app/(dashboard)/candidatures/_components/modals/AddCandidatureModal"
import { AddToCandidaturesConfirmModal } from "@/app/(dashboard)/analyser/_components/modals/AddToCandidaturesConfirmModal"

// The form fetches the user's CVs: it is not what these tests are about.
vi.mock("@/app/(dashboard)/candidatures/_components/forms/CandidatureForm", () => ({
  CandidatureForm: () => <div>Formulaire</div>,
}))

function backdropOf(content: HTMLElement) {
  const backdrop = content.closest(".fixed")
  if (!(backdrop instanceof HTMLElement)) throw new Error("backdrop not found")
  return backdrop
}

describe("candidature modals", () => {
  it("keeps the candidature form open on a click outside", () => {
    const onClose = vi.fn()
    render(
      <AddCandidatureModal isOpen onClose={onClose} onSubmit={vi.fn()} isPending={false} />
    )

    fireEvent.click(backdropOf(screen.getByText("Formulaire")))

    expect(onClose).not.toHaveBeenCalled()
    // Cancelling is still one click away.
    fireEvent.click(screen.getByRole("button", { name: "Annuler" }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it("keeps the save confirmation open on a click outside", () => {
    const onClose = vi.fn()
    render(<AddToCandidaturesConfirmModal isOpen onClose={onClose} onConfirm={vi.fn()} />)

    fireEvent.click(backdropOf(screen.getByText(/Voulez-vous ajouter cette offre/)))

    expect(onClose).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole("button", { name: "Annuler" }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
