import { beforeEach, describe, expect, it } from "vitest"

import { isShowing, useAnalyseStore, type AnalyserTarget } from "@/store/analyse.store"
import { useAnswersStore } from "@/store/answers.store"
import { useMessagesStore } from "@/store/useMessagesStore"
import type { SSEResultEvent } from "@/types"
import { OFFER, analyse } from "./analyses"

const store = () => useAnalyseStore.getState()
const ALONE: AnalyserTarget = { candidatureId: null, analyseId: null }
const CANDIDATURE: AnalyserTarget = { candidatureId: "cand-1", analyseId: null }
const candidature = { id: "cand-1", companyName: "Datameid", jobTitle: "Dev IA" }
const draft = { cv: "cv-1", jobDescription: OFFER }
const result = { type: "result", ...analyse, analyse_id: null } as unknown as SSEResultEvent

function finishRun() {
  store().setDraft(draft)
  const id = store().start()
  store().receive(id, result)
  store().finish(id, "analyse-1")
}

describe("analyse store", () => {
  beforeEach(() => {
    store().open(ALONE)
    store().reset()
  })

  it("shows the results once saved only, with the id the chat needs", () => {
    store().setDraft(draft)
    const id = store().start()
    store().receive(id, result)
    expect(store().phase).toBe("running")

    store().finish(id, "analyse-1")
    expect(store()).toMatchObject({ phase: "results", analyse: { id: "analyse-1", cv_id: "cv-1", job_description: OFFER } })
  })

  it("keeps a stopped analysis for the way back from the settings", () => {
    store().setDraft(draft)
    store().fail(store().start(), { code: "AI_PROVIDER_ERROR", cause: "key_rejected", step: "scoring" })

    store().open(ALONE, true)

    expect(store()).toMatchObject({ phase: "failed", draft })
  })

  it("reads a candidature again on arrival, unless something was typed", () => {
    store().open(CANDIDATURE)
    expect(store().phase).toBe("opening")
    store().resolve({ draft, candidature })

    store().open(CANDIDATURE, true)
    expect(store().phase).toBe("opening")

    store().resolve({ draft, candidature })
    store().setDraft({ ...draft, jobDescription: "Corrigée" })
    store().open(CANDIDATURE, true)
    expect(store()).toMatchObject({ phase: "form", draft: { jobDescription: "Corrigée" } })
  })

  it("does not show a candidature's result on the page alone", () => {
    store().open(CANDIDATURE)
    store().resolve({ draft, candidature, analyse })

    expect(isShowing(store(), CANDIDATURE)).toBe(true)
    expect(isShowing(store(), ALONE)).toBe(false)
    expect(isShowing(store(), { candidatureId: null, analyseId: "autre" })).toBe(false)
  })

  it("forgets the conversation with the analysis it was about", () => {
    finishRun()
    useMessagesStore.getState().setConversationId("conv-1")
    store().markSaved()

    store().start()

    expect(useMessagesStore.getState().conversation_id).toBeFalsy()
    expect(store().isSaved).toBe(false)
  })
})

describe("answers store", () => {
  beforeEach(() => useAnswersStore.setState({ byAnalyse: {} }))

  it("takes an answer back", () => {
    const { answer } = useAnswersStore.getState()
    answer("a", "airflow", "added")
    answer("a", "airflow", null)

    expect(useAnswersStore.getState().byAnalyse.a).toEqual({})
  })

  it("lets the oldest analyses go", () => {
    for (let index = 0; index < 52; index++) useAnswersStore.getState().answer(`a${index}`, "airflow", "added")

    const kept = Object.keys(useAnswersStore.getState().byAnalyse)
    expect(kept).toHaveLength(50)
    expect(kept).not.toContain("a1")
    expect(kept).toContain("a51")
  })

  it("opens the form on the offer when the CV is known, and back on the CV when it is refused", () => {
    store().resolve({ draft: { cv: null, jobDescription: OFFER } })
    expect(store().step).toBe("cv")
    store().resolve({ draft })
    expect(store().step).toBe("offer")
    store().rejectCv(store().start(), "Illisible")
    expect(store()).toMatchObject({ phase: "form", step: "cv", rejectedCv: { cv: "cv-1" } })
  })

  it("goes back to the offer, with what was typed, once stopped", () => {
    store().setDraft(draft)
    const id = store().start()
    expect(store().run).toMatchObject({ id, isStopping: false })

    store().cancel(id)

    expect(store()).toMatchObject({ phase: "form", step: "offer", draft, run: null, failure: null })
  })
})
