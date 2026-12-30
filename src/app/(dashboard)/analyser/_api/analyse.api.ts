import { api } from "@/lib/api"
import type { AnalyseDraft } from "@/store/analyse.store"
import type { AnalyseDetailsApiResponse, AnalyseStopApiResponse } from "../_types/api"

export const ANALYSE_STREAM_ENDPOINT = "/api/ia/analyse-stream"

/** What the address of the page names: a candidature or an analysis. */
export const ANALYSE_TARGET_QUERY_KEY = "analyse-target"

export const fetchAnalyseDetails = (analyseId: string) =>
  api.get<AnalyseDetailsApiResponse>(`/api/analyse/${analyseId}`)

/** Asks the server to stop a running analysis, and its call to the AI service. */
export const stopAnalysis = (analyseId: string) =>
  api.post<AnalyseStopApiResponse>(`${ANALYSE_STREAM_ENDPOINT}/${analyseId}/stop`, {})

/** The body of an analysis. `analyseId` is the id it takes. */
export function toAnalyseForm(analyseId: string, { cv, jobDescription }: AnalyseDraft, candidatureId?: string): FormData {
  const form = new FormData()
  form.append("analyse_id", analyseId)
  form.append("job_description", jobDescription)
  if (cv) form.append("cv_id", cv)
  if (candidatureId) form.append("candidature_id", candidatureId)
  return form
}
