import { describe, it, expect, vi, beforeEach } from "vitest"
import { renderHook, act } from "@testing-library/react"

const mutate = vi.fn()
vi.mock("../../app/(dashboard)/candidatures/_hooks/useAddCandidature", () => ({
  useAddCandidature: () => ({ mutate, isPending: false }),
}))

import { useAddToCandidatures } from "../../app/(dashboard)/analyser/_hooks/useAddToCandidatures"

describe("useAddToCandidatures", () => {
  beforeEach(() => vi.clearAllMocks())

  it("pre-fills the form with the offer, the CV, the analysis and its written record", () => {
    const { result } = renderHook(() =>
      useAddToCandidatures({
        jobDescription: "Dev IA",
        cvId: "cv-1",
        analyseId: "analyse-1",
        notes: "Analyse IA — score global : 70/100",
      })
    )

    expect(result.current.initialValues).toMatchObject({
      job_description: "Dev IA",
      cv_id: "cv-1",
      analyse_id: "analyse-1",
      notes: "Analyse IA — score global : 70/100",
    })
  })

  it("leaves the analysis and the notes empty when there are none", () => {
    const { result } = renderHook(() => useAddToCandidatures({ jobDescription: "Dev IA" }))

    expect(result.current.initialValues).toMatchObject({ cv_id: "", analyse_id: "", notes: "" })
  })

  it("walks closed → confirm → form, and submits what the form returns", () => {
    const { result } = renderHook(() => useAddToCandidatures({ jobDescription: "Dev IA" }))
    expect(result.current.isConfirmOpen).toBe(false)

    act(() => result.current.start())
    expect(result.current.isConfirmOpen).toBe(true)

    act(() => result.current.confirm())
    expect(result.current.isFormOpen).toBe(true)

    const values = { ...result.current.initialValues, company_name: "Datameid", job_title: "Dev IA" }
    act(() => result.current.submit(values))
    expect(mutate).toHaveBeenCalledWith(values, expect.any(Object))
  })
})
