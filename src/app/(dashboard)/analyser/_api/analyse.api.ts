import { api } from "@/lib/api"
import type { AnalyseDraft } from "@/store/analyse.store"
import type { AnalyseDetailsApiResponse } from "../_types/api"

export const ANALYSE_STREAM_ENDPOINT = "/api/ia/analyse-stream"

/** What the address of the page names: a candidature or an analysis. */
export const ANALYSE_TARGET_QUERY_KEY = "analyse-target"

export const fetchAnalyseDetails = (analyseId: string) =>
  api.get<AnalyseDetailsApiResponse>(`/api/analyse/${analyseId}`)

/** The body of an analysis: a file chosen now, or the id of a stored CV. */
export function toAnalyseForm({ cv, jobDescription }: AnalyseDraft, candidatureId?: string): FormData {
  const form = new FormData()
  form.append("job_description", jobDescription)
  if (cv instanceof File) form.append("cv_file", cv)
  else if (cv) form.append("cv_id", cv)
  if (candidatureId) form.append("candidature_id", candidatureId)
  return form
}
