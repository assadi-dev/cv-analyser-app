import { api } from "@/lib/api"

export const JOB_BOARDS_QUERY_KEY = "job-boards"

/** A site where the user finds offers. Each account has its own list. */
export interface JobBoard {
  id: string
  name: string
  description: string | null
  /** The web address of an image. */
  logo: string | null
  is_favorite: boolean
}

export interface JobBoardInput {
  name: string
  description: string | null
  logo: string | null
}

/** The only ones offered when a candidature is written, by name. */
export const fetchFavoriteJobBoards = () => api.get<JobBoard[]>("/api/job-boards/favorites")

export type JobBoardSort = "name" | "created_at"

export interface JobBoardPage {
  items: JobBoard[]
  total: number
  page: number
  pages: number
}

/** How many the settings show at once. */
export const JOB_BOARDS_PAGE_SIZE = 4

export const searchJobBoards = (q: string, sort: JobBoardSort, page: number) =>
  api.get<JobBoardPage>(
    `/api/job-boards/search?${new URLSearchParams({ q, sort, page: String(page), page_size: String(JOB_BOARDS_PAGE_SIZE) })}`,
  )

export const createJobBoard = (input: JobBoardInput) => api.post<JobBoard>("/api/job-boards", input)

export const updateJobBoard = (id: string, changes: Partial<JobBoardInput>) =>
  api.patch<JobBoard>(`/api/job-boards/${id}`, changes)

export const setJobBoardFavorite = (id: string, isFavorite: boolean) =>
  isFavorite ? api.put<JobBoard>(`/api/job-boards/${id}/favorite`, {}) : api.delete<JobBoard>(`/api/job-boards/${id}/favorite`)

export const deleteJobBoard = (id: string) => api.delete<void>(`/api/job-boards/${id}`)
