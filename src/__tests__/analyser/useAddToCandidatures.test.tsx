import { describe, it, expect, vi, beforeEach } from "vitest"
import { renderHook, act } from "@testing-library/react"

const mutate = vi.fn()
vi.mock("../../app/(dashboard)/candidatures/_hooks/useAddCandidature", () => ({
  useAddCandidature: () => ({ mutate, isPending: false }),
}))

import { useAnalyseStore } from "@/store/analyse.store"
import { useAnswersStore } from "@/store/answers.store"
import { useAddToCandidatures } from "../../app/(dashboard)/analyser/_hooks/useAddToCandidatures"
import { analyse } from "./analyses"

describe("useAddToCandidatures", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useAnalyseStore.getState().reset()
    useAnswersStore.setState({ byAnalyse: {} })
  })

  it("pre-fills the form with the offer, the CV, the analysis and its written record", () => {
    const { result } = renderHook(() => useAddToCandidatures(analyse))

    expect(result.current.initialValues).toMatchObject({
      job_description: analyse.job_description,
      cv_id: "cv-1",
      analyse_id: "analyse-1",
      notes: expect.stringContaining("score global : 78/100"),
    })
  })

  it("leaves the CV empty when the analysis ran on a file", () => {
    const { result } = renderHook(() => useAddToCandidatures({ ...analyse, cv_id: null }))

    expect(result.current.initialValues).toMatchObject({ cv_id: "" })
  })

  it("walks closed → confirm → form, and submits what the form returns", () => {
    const { result } = renderHook(() => useAddToCandidatures(analyse))
    expect(result.current.isConfirmOpen).toBe(false)

    act(() => result.current.start())
    expect(result.current.isConfirmOpen).toBe(true)

    act(() => result.current.confirm())
    expect(result.current.isFormOpen).toBe(true)

    const values = { ...result.current.initialValues, company_name: "Datameid", job_title: "Dev IA" }
    act(() => result.current.submit(values))
    expect(mutate).toHaveBeenCalledWith(values, expect.any(Object))
    expect(result.current.isFormOpen).toBe(true)
  })

  it("once added, closes and hands the answers over to the candidature's own copy", () => {
    useAnswersStore.getState().answer("analyse-1", "airflow", "added")
    mutate.mockImplementation((_values, { onSuccess }) => onSuccess({ analyse_id: "copie" }))
    const { result } = renderHook(() => useAddToCandidatures(analyse))

    act(() => result.current.confirm())
    act(() => result.current.submit(result.current.initialValues))

    expect(result.current.isFormOpen).toBe(false)
    expect(useAnalyseStore.getState().isSaved).toBe(true)
    expect(useAnswersStore.getState().byAnalyse.copie).toEqual({ airflow: "added" })
  })
})
