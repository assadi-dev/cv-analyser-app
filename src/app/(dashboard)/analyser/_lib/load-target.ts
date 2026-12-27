import { fetchCandidature } from "@/app/(dashboard)/candidatures/_api/candidatures.api"
import { ApiRequestError } from "@/lib/api"
import type { AnalyserTarget, Opened } from "@/store/analyse.store"
import { fetchAnalyseDetails } from "../_api/analyse.api"
import type { AnalyseDetailsApiResponse } from "../_types/api"

/** Null for what does not exist, or belongs to someone else. Any other failure goes on. */
const orNull = (error: unknown) => {
  if (error instanceof ApiRequestError && error.status === 404) return null
  throw error
}

/** An analysis cut short before the API erased those leaves a row without a result. */
const hasResult = ({ score_global, keywords_found, keywords_missing }: AnalyseDetailsApiResponse) =>
  score_global > 0 || keywords_found.length + keywords_missing.length > 0

/** Brings back what the address names: the candidature, its CV, its offer, its analysis. */
export async function loadTarget({ candidatureId, analyseId }: AnalyserTarget): Promise<Opened> {
  const candidature = candidatureId ? await fetchCandidature(candidatureId).catch(orNull) : null
  const id = candidatureId ? candidature?.analyse_id : analyseId
  const analyse = id ? await fetchAnalyseDetails(id).catch(orNull) : null

  let missing: Opened["missing"] = null
  if (candidatureId && !candidature) missing = "candidature"
  else if (!candidatureId && analyseId && !analyse) missing = "analyse"

  return {
    draft: {
      cv: candidature?.cv_id ?? analyse?.cv_id ?? null,
      jobDescription: candidature?.job_description?.trim() || analyse?.job_description?.trim() || "",
    },
    analyse: analyse && hasResult(analyse) ? analyse : null,
    candidature: candidature && {
      id: candidature.id,
      companyName: candidature.company_name,
      jobTitle: candidature.job_title,
    },
    missing,
  }
}
