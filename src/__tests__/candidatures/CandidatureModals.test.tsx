import { beforeEach, describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"

vi.mock("@/api/job-boards.api", async (original) => ({
  ...(await original<object>()),
  fetchFavoriteJobBoards: vi.fn(async () => [{ id: "apec", name: "Apec", description: null, logo: null, is_favorite: true }]),
}))
vi.mock("@/api/cvs.api", async (original) => ({
  ...(await original<object>()),
  fetchCvs: vi.fn(async () => [{ id: "cv-1", name: "CV backend.pdf", is_default: true }]),
  uploadCv: vi.fn(async () => ({ id: "cv-2", name: "nouveau.pdf" })),
}))
vi.mock("@/lib/logger", () => ({ logError: vi.fn() }))

import { AddToCandidaturesConfirmModal } from "@/app/(dashboard)/analyser/_components/modals/AddToCandidaturesConfirmModal"
import { AddCandidatureModal } from "@/app/(dashboard)/candidatures/_components/modals/AddCandidatureModal"
import { CANDIDATURE_FORM_DEFAULTS, type CandidatureFormValues } from "@/app/(dashboard)/candidatures/_lib/candidature.schema"
import { uploadCv } from "@/api/cvs.api"
import { CompanyStep } from "@/app/(dashboard)/candidatures/_components/forms/CandidatureForm/CompanyStep"
import { fetchFavoriteJobBoards } from "@/api/job-boards.api"
import { useForm } from "react-hook-form"
import { Form } from "@/components/ui/form"

const onClose = vi.fn()
const onSubmit = vi.fn()
const press = (name: string) => userEvent.click(screen.getByRole("button", { name }))
const step = (label: string) => screen.findByRole("group", { name: new RegExp(`^Étape \\d sur 5, ${label}$`) })

function show(initialValues?: Partial<CandidatureFormValues>) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <AddCandidatureModal
        isOpen
        onClose={onClose}
        onSubmit={onSubmit}
        isPending={false}
        initialValues={initialValues && { ...CANDIDATURE_FORM_DEFAULTS, ...initialValues }}
      />
    </QueryClientProvider>,
  )
}

beforeEach(() => vi.clearAllMocks())

function Company({ current }: { current?: { id: string; name: string; logo: null } }) {
  const form = useForm<CandidatureFormValues>({ defaultValues: { ...CANDIDATURE_FORM_DEFAULTS, job_board_id: current?.id ?? "" } })
  return <Form {...form}><CompanyStep currentJobBoard={current} /></Form>
}

const offeredBoards = async (current?: { id: string; name: string; logo: null }) => {
  render(<QueryClientProvider client={new QueryClient()}><Company current={current} /></QueryClientProvider>)
  await waitFor(() => expect(fetchFavoriteJobBoards).toHaveBeenCalled())
  await userEvent.click(screen.getByRole("combobox", { name: "Job board" }))
  await screen.findByRole("option", { name: "Apec" })
  return screen.getAllByRole("option").map((option) => option.textContent)
}

describe("the job boards of the form", () => {
  it("offers the favorites", async () => {
    expect(await offeredBoards()).toEqual(["Non renseigné", "Apec"])
  })

  it("keeps the one a candidature already has, favorite or not", async () => {
    expect(await offeredBoards({ id: "zety", name: "Zety", logo: null })).toEqual(["Non renseigné", "Zety", "Apec"])
  })
})

describe("adding a candidature", () => {
  it("goes through the offer, the CV, the company, the contacts and the notes", async () => {
    show({ analyse_id: "analyse-1" })
    await press("Suivant")
    expect(await screen.findByText("Collez la fiche de poste.")).toBeInTheDocument()

    // The message goes away as soon as it is no longer true.
    await userEvent.type(screen.getByLabelText("Fiche de poste"), "Une offre")
    await waitFor(() => expect(screen.queryByText("Collez la fiche de poste.")).not.toBeInTheDocument())
    await press("Suivant")
    await step("Votre CV")
    await press("Suivant")
    await step("Entreprise")
    await userEvent.type(await screen.findByLabelText("Entreprise"), "Orée")
    // Enter goes to the next step, it does not send.
    await userEvent.type(screen.getByLabelText("Intitulé du poste"), "Développeur{Enter}")
    await step("Contacts")

    await userEvent.click(await screen.findByRole("button", { name: "Ajouter un contact" }))
    await userEvent.type(screen.getByLabelText("Nom"), "Léa")
    await press("Suivant")
    expect(await screen.findByText(/Complétez le nom et le moyen/)).toBeInTheDocument()
    // The label of the button follows what is typed.
    await press("Retirer Léa")
    await press("Suivant")
    await step("Notes")
    expect(onSubmit).not.toHaveBeenCalled()

    await userEvent.click(await screen.findByRole("button", { name: "Ajouter" }))
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
    expect(onSubmit.mock.calls[0]?.[0]).toMatchObject({
      job_description: "Une offre", company_name: "Orée", contacts: [], contract_type: "", analyse_id: "analyse-1",
    })
  })

  it("imports a CV from a field the keyboard reaches, and chooses it", async () => {
    show({ job_description: "Une offre" })
    await press("Suivant")
    await step("Votre CV")
    const field = await screen.findByLabelText("Importer un CV en PDF")
    screen.getByRole("combobox", { name: "Choisir un CV enregistré" }).focus()
    await userEvent.tab()
    expect(field).toHaveFocus()

    await userEvent.upload(field, new File(["x"], "cv.docx"), { applyAccept: false })
    expect(await screen.findByText("Ce fichier n'est pas un PDF.")).toBeInTheDocument()
    expect(uploadCv).not.toHaveBeenCalled()

    await userEvent.upload(field, new File(["x"], "nouveau.pdf", { type: "application/pdf" }))
    expect(await screen.findByText("Importé, et ajouté à vos CV enregistrés")).toBeInTheDocument()
    await press("Suivant")
    await userEvent.type(await screen.findByLabelText("Entreprise"), "Orée")
    await userEvent.type(screen.getByLabelText("Intitulé du poste"), "Dev{Enter}")
    await step("Contacts")
    await press("Suivant")
    await step("Notes")
    await userEvent.click(screen.getByRole("button", { name: "Ajouter" }))
    await waitFor(() => expect(onSubmit.mock.calls[0]?.[0]).toMatchObject({ cv_id: "cv-2" }))
  })

  it.each([["dropped", "drop", "dataTransfer"], ["pasted", "paste", "clipboardData"]] as const)("imports a CV that is %s", async (_name, gesture, source) => {
    show({ job_description: "Une offre" })
    await press("Suivant")
    const field = await screen.findByLabelText("Importer un CV en PDF")
    const files = [new File(["x"], "nouveau.pdf", { type: "application/pdf" })]
    fireEvent[gesture](field, { [source]: { files } })
    expect(await screen.findByText("Importé, et ajouté à vos CV enregistrés")).toBeInTheDocument()
    expect(uploadCv).toHaveBeenCalledTimes(1)
  })

  it("closes at once while nothing is typed", async () => {
    show()
    await userEvent.keyboard("{Escape}")
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it.each([["Échap", () => userEvent.keyboard("{Escape}")], ["Annuler", () => press("Annuler")], ["the cross", () => press("Fermer")]])(
    "asks before it drops what was typed: %s",
    async (_name, leave) => {
      show()
      await userEvent.type(screen.getByLabelText("Fiche de poste"), "Une offre")
      await leave()
      expect(onClose).not.toHaveBeenCalled()
      expect(screen.getByRole("button", { name: "Continuer" })).toHaveFocus()
      await press("Continuer")
      expect(screen.getByLabelText("Fiche de poste")).toHaveValue("Une offre")

      await leave()
      await press("Abandonner")
      expect(onClose).toHaveBeenCalledTimes(1)
    },
  )

  it("ignores a click beside it", async () => {
    show()
    const backdrop = document.querySelector("[data-slot=modal-backdrop]")!
    fireEvent.pointerDown(backdrop)
    fireEvent.click(backdrop)
    expect(onClose).not.toHaveBeenCalled()
  })
})

it("keeps the save confirmation open on a click outside", async () => {
  render(<AddToCandidaturesConfirmModal isOpen onClose={onClose} onConfirm={vi.fn()} />)
  fireEvent.click(screen.getByText(/Voulez-vous ajouter cette offre/).closest(".fixed")!)
  expect(onClose).not.toHaveBeenCalled()
  await press("Annuler")
  expect(onClose).toHaveBeenCalledTimes(1)
})
