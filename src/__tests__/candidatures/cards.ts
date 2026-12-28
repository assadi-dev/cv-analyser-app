import type { BoardCard, CandidatureDetail, CandidatureStatus, KanbanBoardResponse } from "@/types"

export const card = (id: string, status: CandidatureStatus, overrides: Partial<BoardCard> = {}): BoardCard => ({
  id,
  company_name: id,
  company_city: null,
  job_title: "Développeur backend",
  status,
  contract_type: "CDI",
  work_mode: "hybrid",
  job_board_id: null,
  job_board: null,
  source_name: null,
  source_url: null,
  notes: null,
  cv_id: null,
  analyse_id: null,
  score: null,
  sent_at: null,
  created_at: "2026-12-20T09:00:00Z",
  updated_at: "2026-12-20T09:00:00Z",
  ...overrides,
})

export const detail = (from: BoardCard, overrides: Partial<CandidatureDetail> = {}): CandidatureDetail => ({
  ...from,
  job_description: "Une offre",
  contacts: [],
  ...overrides,
})

export function board(...cards: BoardCard[]): KanbanBoardResponse {
  const of = (status: CandidatureStatus) => cards.filter((one) => one.status === status)
  return {
    columns: {
      to_send: of("to_send"),
      sent: of("sent"),
      interview: of("interview"),
      accepted: of("accepted"),
      rejected: of("rejected"),
    },
  }
}
