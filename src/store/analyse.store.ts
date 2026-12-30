/**
 * Where the user is on the Analyser page, and what they have entered.
 *
 * Kept out of the components: going to the settings to correct a key, then
 * coming back, must find the CV, the offer and the analysis as they were.
 */

import { create } from "zustand"
import type { AIProvider, Analyse, AnalyseStep, SSEResultEvent } from "@/types"
import { useMessagesStore } from "./useMessagesStore"

export type AnalyserPhase = "opening" | "form" | "running" | "failed" | "results"

/** What the address of the page names. */
export interface AnalyserTarget {
  candidatureId: string | null
  analyseId: string | null
}

/** The two steps of the form. */
export type AnalyseFormStep = "cv" | "offer"

export interface AnalyseDraft {
  /** The id of a stored CV. */
  cv: string | null
  jobDescription: string
}

/** The candidature the analysis gets attached to. */
export interface AnalysedCandidature {
  id: string
  companyName: string
  jobTitle: string
}

export interface AnalyseRun {
  /**
   * The id the analysis takes, chosen here to stop it. It also tells the run
   * apart from a later one: its stream goes on when the user opens something else.
   */
  id: string
  /** Cuts the stream when the server cannot be asked to stop. */
  controller: AbortController
  /** Asked to stop, and not stopped yet. */
  isStopping: boolean
  /** The last step the server is done with. */
  step: AnalyseStep | null
  progress: number
  /** Words of the offer already found in the CV. */
  found: string[]
  result: SSEResultEvent | null
}

export interface AnalyseFailure {
  code: string
  cause?: string
  provider?: AIProvider | null
  /** The step it stopped at. */
  step: AnalyseStep | null
}

export interface RejectedCv {
  cv: string | null
  message: string
}

/** The address names something deleted, or that belongs to someone else. */
export type MissingTarget = "candidature" | "analyse"

/** What opening a saved analysis or a candidature found. */
export interface Opened {
  draft: AnalyseDraft
  analyse?: Analyse | null
  candidature?: AnalysedCandidature | null
  missing?: MissingTarget | null
}

interface AnalyseState {
  phase: AnalyserPhase
  /** The last address opened. */
  target: AnalyserTarget
  candidature: AnalysedCandidature | null
  missing: MissingTarget | null
  draft: AnalyseDraft
  step: AnalyseFormStep
  /** The user typed or chose something: not to be replaced by what is stored. */
  isEdited: boolean
  /** The CV the server could not read: refused until another one is chosen. */
  rejectedCv: RejectedCv | null
  run: AnalyseRun | null
  failure: AnalyseFailure | null
  analyse: Analyse | null
  /** The analysis has been added to the candidatures. */
  isSaved: boolean
}

interface AnalyseStore extends AnalyseState {
  /** `isArriving`: the page has just been shown, not only its address changed. */
  open: (target: AnalyserTarget, isArriving?: boolean) => void
  resolve: (opened: Opened) => void
  setDraft: (draft: AnalyseDraft) => void
  setStep: (step: AnalyseFormStep) => void
  /** Returns the id of the run. */
  start: () => string
  advance: (step: AnalyseStep, progress: number, found?: string[]) => void
  receive: (result: SSEResultEvent) => void
  finish: (analyseId: string) => void
  setStopping: (isStopping: boolean) => void
  /** The run was stopped: back to the form with the same CV and offer. */
  cancel: () => void
  fail: (failure: AnalyseFailure) => void
  rejectCv: (message: string) => void
  markSaved: () => void
  /** Back to the form with the same CV and offer. */
  edit: () => void
  /** Back to an empty form. */
  reset: () => void
}

const NO_TARGET: AnalyserTarget = { candidatureId: null, analyseId: null }

const INITIAL: AnalyseState = {
  phase: "form",
  target: NO_TARGET,
  candidature: null,
  missing: null,
  draft: { cv: null, jobDescription: "" },
  step: "cv",
  isEdited: false,
  rejectedCv: null,
  run: null,
  failure: null,
  analyse: null,
  isSaved: false,
}

const isBusy = ({ phase }: AnalyseState) => phase === "running" || phase === "failed"

/**
 * Whether what is on screen answers this address. The page asks while it
 * renders: otherwise the previous analysis would flash before the one asked for.
 */
export function isShowing(state: AnalyseState, { candidatureId, analyseId }: AnalyserTarget): boolean {
  if (state.target.candidatureId === candidatureId && state.target.analyseId === analyseId) return true
  if (state.phase === "opening") return false
  if (candidatureId) return state.candidature?.id === candidatureId
  if (analyseId) return state.analyse?.id === analyseId
  // The page on its own: an analysis under way or stopped waits there, a candidature's result does not.
  return !state.candidature || isBusy(state)
}

export const useAnalyseStore = create<AnalyseStore>((set, get) => {
  /** The conversation belongs to the analysis it was started on. */
  const forgetConversation = () => useMessagesStore.getState().reset()

  return {
    ...INITIAL,

    open: (target, isArriving = false) => {
      const state = get()
      const hasTarget = Boolean(target.candidatureId ?? target.analyseId)
      // The offer or the CV of the candidature may have changed since.
      const isOutdated = isArriving && hasTarget && state.phase === "form" && !state.isEdited
      if (isShowing(state, target) && !isOutdated) {
        set({ target })
        return
      }
      forgetConversation()
      set({ ...INITIAL, target, phase: hasTarget ? "opening" : "form" })
    },

    resolve: ({ draft, analyse = null, candidature = null, missing = null }) =>
      set({
        phase: analyse ? "results" : "form",
        draft,
        // Its CV is already known: on to the offer, which names it.
        step: draft.cv ? "offer" : "cv",
        analyse,
        candidature,
        missing,
      }),

    setDraft: (draft) => set({ draft, isEdited: true }),

    setStep: (step) => set({ step }),

    start: () => {
      forgetConversation()
      const id = crypto.randomUUID()
      const controller = new AbortController()
      set({
        phase: "running",
        run: { id, controller, isStopping: false, step: null, progress: 0, found: [], result: null },
        failure: null,
        rejectedCv: null,
        analyse: null,
        isSaved: false,
        isEdited: true,
      })
      return id
    },

    advance: (step, progress, found) =>
      set(({ run }) => (run ? { run: { ...run, step, progress, found: found ?? run.found } } : {})),

    receive: (result) => set(({ run }) => (run ? { run: { ...run, result } } : {})),

    // Shown once saved only: the chat and the candidatures need its id.
    finish: (analyseId) =>
      set(({ run, draft }) => {
        if (!run?.result) return {}
        const { type: _type, analyse_id: _id, ...scores } = run.result
        return {
          phase: "results",
          run: null,
          analyse: {
            ...scores,
            id: analyseId,
            job_description: draft.jobDescription,
            cv_id: draft.cv,
          },
        }
      }),

    setStopping: (isStopping) => set(({ run }) => (run ? { run: { ...run, isStopping } } : {})),

    cancel: () => set({ phase: "form", step: "offer", run: null }),

    fail: (failure) => set({ phase: "failed", failure, run: null }),

    rejectCv: (message) =>
      set(({ draft }) => ({ phase: "form", step: "cv", run: null, rejectedCv: { cv: draft.cv, message } })),

    markSaved: () => set({ isSaved: true }),

    edit: () => set({ phase: "form", step: "cv", failure: null, analyse: null, isEdited: true }),

    // The target stays: it is the address still on screen, which the page then clears.
    reset: () => {
      forgetConversation()
      set(({ target }) => ({ ...INITIAL, target }))
    },
  }
})
