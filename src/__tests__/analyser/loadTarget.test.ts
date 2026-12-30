import { beforeEach, describe, it, expect, vi } from "vitest"

vi.mock("@/app/(dashboard)/candidatures/_api/candidatures.api", () => ({ fetchCandidature: vi.fn() }))
vi.mock("../../app/(dashboard)/analyser/_api/analyse.api", () => ({ fetchAnalyseDetails: vi.fn() }))

import { fetchCandidature } from "@/app/(dashboard)/candidatures/_api/candidatures.api"
import { ApiRequestError } from "@/lib/api"
import { fetchAnalyseDetails } from "../../app/(dashboard)/analyser/_api/analyse.api"
import { loadTarget } from "../../app/(dashboard)/analyser/_lib/load-target"
import { analyse } from "./analyses"

const candidature = {
  id: "cand-1",
  company_name: "Datameid",
  job_title: "Dev IA",
  cv_id: "cv-2",
  job_description: "L'offre de la candidature",
  analyse_id: "analyse-1",
}
const notFound = new ApiRequestError(404, "NOT_FOUND", "Not found")

describe("loadTarget", () => {
  beforeEach(() => {
    vi.mocked(fetchCandidature).mockReset().mockResolvedValue(candidature as never)
    vi.mocked(fetchAnalyseDetails).mockReset().mockResolvedValue(analyse as never)
  })

  it("brings a saved analysis back with its CV and its offer", async () => {
    await expect(loadTarget({ candidatureId: null, analyseId: "analyse-1" })).resolves.toEqual({
      draft: { cv: "cv-1", jobDescription: analyse.job_description },
      analyse,
      candidature: null,
      missing: null,
    })
  })

  it("prefers what the candidature holds now", async () => {
    const opened = await loadTarget({ candidatureId: "cand-1", analyseId: null })

    expect(opened.draft).toEqual({ cv: "cv-2", jobDescription: "L'offre de la candidature" })
    expect(opened.candidature).toEqual({ id: "cand-1", companyName: "Datameid", jobTitle: "Dev IA" })
  })

  it("opens the form for a candidature not analysed yet", async () => {
    vi.mocked(fetchCandidature).mockResolvedValue({ ...candidature, analyse_id: null } as never)

    await expect(loadTarget({ candidatureId: "cand-1", analyseId: null })).resolves.toMatchObject({ analyse: null, missing: null })
    expect(fetchAnalyseDetails).not.toHaveBeenCalled()
  })

  it("leaves out an analysis cut short, which has no result", async () => {
    vi.mocked(fetchAnalyseDetails).mockResolvedValue({ ...analyse, score_global: 0, keywords_found: [], keywords_missing: [] } as never)

    await expect(loadTarget({ candidatureId: null, analyseId: "analyse-1" })).resolves.toMatchObject({ analyse: null, missing: null })
  })

  it("says what no longer exists, but not of an outage", async () => {
    vi.mocked(fetchCandidature).mockRejectedValue(notFound)
    vi.mocked(fetchAnalyseDetails).mockRejectedValue(notFound)
    await expect(loadTarget({ candidatureId: "x", analyseId: null })).resolves.toMatchObject({ missing: "candidature" })
    await expect(loadTarget({ candidatureId: null, analyseId: "x" })).resolves.toMatchObject({ missing: "analyse" })

    vi.mocked(fetchAnalyseDetails).mockRejectedValue(new ApiRequestError(502, "BAD_GATEWAY", "Down"))
    await expect(loadTarget({ candidatureId: null, analyseId: "x" })).rejects.toThrow("Down")
  })
})
