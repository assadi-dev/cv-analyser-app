/**
 * Where the user is on the Analyser page, and what they have entered.
 *
 * Kept out of the components: going to the settings to correct a key, then
 * coming back, must find the CV, the offer and the analysis as they were.
 *
 * An analysis goes on when the user opens another candidature: what it needs is
 * then set aside, and comes back on screen as it was. `analysisTracker.store`
 * tells the top bar about it.
 */

import { create } from "zustand"
import type { AIProvider, Analyse, AnalyseStep, SSEResultEvent } from "@/types"
import { useAnalysisTracker, type TrackedAnalysis } from "./analysisTracker.store"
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
   * The id the analysis takes, chosen here to stop it. Its stream goes on when
   * the user opens something else: the id tells which analysis an event is about.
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

/** An analysis that a reload took away. */
export interface LostRun {
  /** Null when the reload itself cut it. */
  failure: AnalyseFailure | null
  /** Came back from the candidature, or from the analysis. */
  hasOffer: boolean
}

/** What opening a saved analysis or a candidature found. */
export interface Opened {
  draft: AnalyseDraft
  analyse?: Analyse | null
  candidature?: AnalysedCandidature | null
  missing?: MissingTarget | null
}

/** One CV, one offer, and what became of them. */
interface Workspace {
  /** Tells one form from the next, which start from different values. */
  key: number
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
  /** The last analysis launched from here, over or not, or the one opened. */
  runId: string | null
  lost: LostRun | null
  failure: AnalyseFailure | null
  analyse: Analyse | null
  /** The analysis has been added to the candidatures. */
  isSaved: boolean
}

interface AnalyseState extends Workspace {
  /** Not on screen, and not to be lost: an analysis under way or unseen, or what was typed. */
  aside: Workspace | null
}

interface AnalyseStore extends AnalyseState {
  /** `isArriving`: the page has just been shown, not only its address changed. */
  open: (target: AnalyserTarget, isArriving?: boolean) => void
  resolve: (opened: Opened) => void
  setDraft: (draft: AnalyseDraft) => void
  setStep: (step: AnalyseFormStep) => void
  /** Returns the id of the run. */
  start: () => string
  advance: (runId: string, step: AnalyseStep, progress: number, found?: string[]) => void
  receive: (runId: string, result: SSEResultEvent) => void
  finish: (runId: string, analyseId: string) => void
  setStopping: (runId: string, isStopping: boolean) => void
  /** The run was stopped: back to the form with the same CV and offer. */
  cancel: (runId: string) => void
  fail: (runId: string, failure: AnalyseFailure) => void
  rejectCv: (runId: string, message: string) => void
  markSaved: () => void
  /** Back to the form with the same CV and offer. */
  edit: () => void
  /** Back to an empty form. */
  reset: () => void
}

const NO_TARGET: AnalyserTarget = { candidatureId: null, analyseId: null }

const INITIAL: Workspace = {
  key: 0,
  phase: "form",
  target: NO_TARGET,
  candidature: null,
  missing: null,
  draft: { cv: null, jobDescription: "" },
  step: "cv",
  isEdited: false,
  rejectedCv: null,
  run: null,
  runId: null,
  lost: null,
  failure: null,
  analyse: null,
  isSaved: false,
}

let lastKey = 0
const blank = (target: AnalyserTarget): Workspace => ({ ...INITIAL, key: ++lastKey, target })

const isBusy = ({ phase }: Workspace) => phase === "running" || phase === "failed"

/**
 * Whether what is on screen answers this address. The page asks while it
 * renders: otherwise the previous analysis would flash before the one asked for.
 */
export function isShowing(state: Workspace, { candidatureId, analyseId }: AnalyserTarget): boolean {
  if (state.target.candidatureId === candidatureId && state.target.analyseId === analyseId) return true
  if (state.phase === "opening") return false
  if (candidatureId) return state.candidature?.id === candidatureId
  if (analyseId) return state.analyse?.id === analyseId || state.runId === analyseId
  // The page on its own: an analysis under way or stopped waits there, a candidature's result does not.
  return !state.candidature || isBusy(state)
}

/** The analysis under way, on screen or not. There is one at most. */
export const currentRun = ({ run, aside }: AnalyseState): AnalyseRun | null => run ?? aside?.run ?? null

/** Under way, or over without the user knowing how. */
const isAwaited = ({ run, runId }: Workspace) =>
  run !== null || useAnalysisTracker.getState().analyses.some(({ id }) => id === runId)

const isTyped = ({ phase, isEdited }: Workspace) => phase === "form" && isEdited

/** The analysis this address asks for, over and unseen, that a reload took out of memory. */
function findUnseen({ runId, aside }: AnalyseState, { candidatureId, analyseId }: AnalyserTarget): TrackedAnalysis | null {
  const unseen = useAnalysisTracker.getState().analyses.filter(
    ({ id, status, ...tracked }) =>
      status !== "running" &&
      id !== runId &&
      id !== aside?.runId &&
      (analyseId && !candidatureId ? id === analyseId : tracked.candidatureId === candidatureId),
  )
  return unseen.at(-1) ?? null
}

/** The same, when nothing of its result is left to open. */
function findLost(state: AnalyseState, target: AnalyserTarget): TrackedAnalysis | null {
  const unseen = findUnseen(state, target)
  return unseen?.status === "ready" ? null : unseen
}

/** Back on the form, with what is left of the analysis a reload took away. */
const recover = (lost: TrackedAnalysis, draft: AnalyseDraft): Partial<Workspace> => ({
  phase: "form",
  draft: { ...draft, cv: draft.cv ?? lost.cvId },
  step: draft.cv ?? lost.cvId ? "offer" : "cv",
  runId: lost.id,
  lost: { failure: lost.failure, hasOffer: draft.jobDescription !== "" },
})

export const useAnalyseStore = create<AnalyseStore>((set, get) => {
  /** The conversation belongs to the analysis it was started on. */
  const forgetConversation = () => useMessagesStore.getState().reset()

  const onScreen = (): Workspace => {
    const state = get()
    return Object.fromEntries(Object.keys(INITIAL).map((key) => [key, state[key as keyof Workspace]])) as unknown as Workspace
  }

  /** Changes what this run belongs to, on screen or set aside. */
  const change = (runId: string, next: (workspace: Workspace, run: AnalyseRun) => Partial<Workspace>) =>
    set((state) => {
      if (state.run?.id === runId) return next(state, state.run)
      const { aside } = state
      return aside?.run?.id === runId ? { aside: { ...aside, ...next(aside, aside.run) } } : {}
    })

  return {
    ...INITIAL,
    aside: null,

    open: (target, isArriving = false) => {
      const state = get()
      const { aside } = state
      const hasTarget = Boolean(target.candidatureId ?? target.analyseId)
      const lost = findLost(state, target)
      // The offer or the CV of the candidature may have changed since.
      const isCurrent = (workspace: Workspace) =>
        isShowing(workspace, target) && !(isArriving && hasTarget && workspace.phase === "form" && !workspace.isEdited)

      if (!lost && isCurrent(state)) {
        set({ target })
        return
      }
      forgetConversation()
      const previous = onScreen()
      if (!lost && aside && isCurrent(aside)) {
        set({ ...aside, target, aside: isAwaited(previous) || isTyped(previous) ? previous : null })
        return
      }
      const known = aside ? [previous, aside] : [previous]
      set({
        ...blank(target),
        ...(hasTarget ? { phase: "opening" } : lost ? recover(lost, INITIAL.draft) : {}),
        aside: known.find(({ run }) => run) ?? known.find(isAwaited) ?? null,
      })
    },

    resolve: ({ draft, analyse = null, candidature = null, missing = null }) => {
      const state = get()
      const unseen = findUnseen(state, state.target)
      set({
        phase: analyse ? "results" : "form",
        draft,
        // Its CV is already known: on to the offer, which names it.
        step: draft.cv ? "offer" : "cv",
        analyse,
        candidature,
        missing,
        runId: unseen?.id ?? analyse?.id ?? null,
      })
      // Its result may have been saved just before the reload: nothing was lost after all.
      if (!unseen || unseen.status === "ready" || analyse?.id === unseen.id) return
      set({ ...recover(unseen, draft), analyse: null, missing: missing === "analyse" ? null : missing })
    },

    setDraft: (draft) => set({ draft, isEdited: true }),

    setStep: (step) => set({ step }),

    start: () => {
      forgetConversation()
      const id = crypto.randomUUID()
      const controller = new AbortController()
      set({
        phase: "running",
        run: { id, controller, isStopping: false, step: null, progress: 0, found: [], result: null },
        runId: id,
        lost: null,
        failure: null,
        rejectedCv: null,
        analyse: null,
        isSaved: false,
        isEdited: true,
      })
      return id
    },

    advance: (runId, step, progress, found) =>
      change(runId, (_, run) => ({ run: { ...run, step, progress, found: found ?? run.found } })),

    receive: (runId, result) => change(runId, (_, run) => ({ run: { ...run, result } })),

    // Shown once saved only: the chat and the candidatures need its id.
    finish: (runId, analyseId) =>
      change(runId, ({ draft }, run) => {
        if (!run.result) return {}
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

    setStopping: (runId, isStopping) => change(runId, (_, run) => ({ run: { ...run, isStopping } })),

    cancel: (runId) => change(runId, () => ({ phase: "form", step: "offer", run: null, runId: null })),

    fail: (runId, failure) => change(runId, () => ({ phase: "failed", failure, run: null })),

    rejectCv: (runId, message) =>
      change(runId, ({ draft }) => ({ phase: "form", step: "cv", run: null, rejectedCv: { cv: draft.cv, message } })),

    markSaved: () => set({ isSaved: true }),

    edit: () => set({ phase: "form", step: "cv", runId: null, failure: null, analyse: null, isEdited: true }),

    // The target stays: it is the address still on screen, which the page then clears.
    reset: () => {
      forgetConversation()
      const { target, aside } = get()
      // An offer typed while another analysis was running: it was waiting for its turn.
      if (aside && isTyped(aside) && !aside.candidature) set({ ...aside, target, aside: null })
      else set(blank(target))
    },
  }
})
