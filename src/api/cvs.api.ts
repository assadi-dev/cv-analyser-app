import { api } from "@/lib/api"
import type { CVSummary } from "@/types"

export const CVS_QUERY_KEY = "cvs"

/** An imported CV is named after its file: the extension says nothing the user needs to read. */
const withPlainName = (cv: CVSummary): CVSummary => ({ ...cv, name: cv.name.replace(/(?<=.)\.(pdf|docx?|txt|md)$/i, "") })

export const fetchCvs = async (): Promise<CVSummary[]> => (await api.get<CVSummary[]>("/api/cvs")).map(withPlainName)

/**
 * Imports a CV. Sent as multipart straight through `fetch`: the JSON client
 * would label the body application/json and lose the multipart boundary.
 */
export const uploadCv = async (file: File): Promise<CVSummary> => {
  const formData = new FormData()
  formData.append("file", file)
  const response = await fetch("/api/cvs", { method: "POST", body: formData })
  if (!response.ok) {
    throw new Error(`CV upload failed (HTTP ${response.status})`)
  }
  return withPlainName((await response.json()) as CVSummary)
}

export const renameCv = async (id: string, name: string) => withPlainName(await api.put<CVSummary>(`/api/cvs/${id}`, { name }))

/** The one that was the default no longer is. */
export const setDefaultCv = (id: string) => api.put<unknown>(`/api/cvs/${id}/default`, {})

/** The most recent of the others becomes the default one, if this one was. */
export const deleteCv = (id: string) => api.delete<unknown>(`/api/cvs/${id}`)

export const CV_FILE_QUERY_KEY = "cv-file"

export const cvFileUrl = (cvId: string) => `/api/cvs/${cvId}/file`

export async function fetchCvFile(cvId: string): Promise<Blob> {
  const response = await fetch(cvFileUrl(cvId))
  if (!response.ok) throw new Error(`CV file unavailable (HTTP ${response.status})`)
  return response.blob()
}
