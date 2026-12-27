import { api } from "@/lib/api"
import type {
  CandidatureDetail,
  CandidatureMovePayload,
  CandidatureMoveResponse,
  CandidatureStatus,
  CandidatureSummary,
  ContactType,
  ContractType,
  KanbanBoardResponse,
  WorkMode,
} from "@/types"

/** All the candidatures, by status: what the list and the board both show. */
export const BOARD_QUERY_KEY = "candidatures-board"
/** One candidature in full: the board leaves out the text of the offer and the contacts. */
export const CANDIDATURE_QUERY_KEY = "candidature"
export const MOVE_MUTATION_KEY = "candidature-move"

export interface ContactPayload {
  name: string
  contact_type: ContactType
  value: string
}

export interface CreateCandidaturePayload {
  company_name: string
  company_city: string | null
  job_title: string
  contract_type: ContractType | null
  work_mode: WorkMode | null
  source_platform: string | null
  source_name: string | null
  source_url: string | null
  status: CandidatureStatus
  notes: string | null
  cv_id: string | null
  /** The candidature gets its own copy of this analysis: scores, recommendations and chat. */
  analyse_id: string | null
  job_description: string
  contacts: ContactPayload[]
}

/** Only the fields present change; `null` clears one; `contacts` replaces the whole list. */
export type UpdateCandidaturePayload = Partial<
  Omit<CreateCandidaturePayload, "analyse_id" | "job_description"> & { job_description: string | null }
>

export const fetchBoard = () => api.get<KanbanBoardResponse>("/api/kanban")

export const fetchCandidature = (id: string) => api.get<CandidatureDetail>(`/api/candidature/${id}`)

export const createCandidature = (payload: CreateCandidaturePayload) =>
  api.post<CandidatureSummary>("/api/candidature", payload)

export const updateCandidature = (id: string, payload: UpdateCandidaturePayload) =>
  api.patch<CandidatureSummary>(`/api/candidature/${id}`, payload)

export const moveCandidature = (id: string, payload: CandidatureMovePayload) =>
  api.patch<CandidatureMoveResponse>(`/api/candidature/${id}/move`, payload)

export const deleteCandidature = (id: string) => api.delete<void>(`/api/candidature/${id}`)
