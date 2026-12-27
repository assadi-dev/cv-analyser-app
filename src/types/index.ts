// ─────────────────────────────────────────────────────────────────────────────
// Shared TypeScript types for the Job Optimizer application
// ─────────────────────────────────────────────────────────────────────────────

// ─── Auth ────────────────────────────────────────────────────────────────────

export interface User {
  id: string
  email: string
  first_name: string | null
  last_name: string | null
  professional_title: string | null
  avatar_url: string | null
  auth_provider: string
  ai_provider: AIProvider
  ai_model: string
  /** The key itself never comes back. */
  has_ai_key: boolean
  /** False while the service is the default one, that nobody chose. */
  ai_configured: boolean
  ai_base_url: string | null
  preferred_language: "fr" | "en"
  ats_threshold: number
  recommendation_detail: "concise" | "detailed"
  is_active: boolean
  created_at: string
  updated_at: string
}

// ─── AI Providers ────────────────────────────────────────────────────────────

export type AIProvider = "openai" | "anthropic" | "groq" | "mistral" | "openrouter" | "ollama" | "custom"

// ─── CV ──────────────────────────────────────────────────────────────────────

export interface CV {
  id: string
  name: string
  file_size_kb: number
  mime_type: string
  is_default: boolean
  key: string
  created_at: string
  updated_at: string
}

export type CVSummary = Omit<CV, "key">

// ─── Candidature ─────────────────────────────────────────────────────────────

export type CandidatureStatus = "to_send" | "sent" | "interview" | "rejected" | "accepted"
export type ContractType = "CDI" | "CDD" | "Freelance" | "Stage" | "Alternance"
export type WorkMode = "remote" | "hybrid" | "on-site"
export type ContactType = "email" | "phone"

export interface Contact {
  id: string
  candidature_id: string
  name: string
  contact_type: ContactType
  value: string
  created_at: string
  updated_at: string
}

export interface Candidature {
  id: string
  user_id: string
  cv_id: string | null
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
  contacts: Contact[]
  created_at: string
  updated_at: string
}

export interface CandidatureSummary {
  id: string
  company_name: string
  company_city: string | null
  job_title: string
  status: CandidatureStatus
  /** Null: the offer does not say. */
  contract_type: ContractType | null
  work_mode: WorkMode | null
  source_platform: string | null
  source_name: string | null
  source_url: string | null
  notes: string | null
  cv_id: string | null
  analyse_id: string | null
  created_at: string
  updated_at: string
}

/** One candidature read in full. */
export interface CandidatureDetail extends CandidatureSummary {
  job_description: string | null
  contacts: Contact[]
}

/** One candidature on the Candidatures page. */
export interface BoardCard extends CandidatureSummary {
  /** Global score of its analysis. Null until one is complete. */
  score: number | null
  /** Null while it is still to be sent. */
  sent_at: string | null
}

// ─── Kanban ──────────────────────────────────────────────────────────────────

/**
 * Where a card goes on the board. No position is sent: the API reads the live
 * rank of its neighbours, so a stale page cannot write a wrong order.
 *
 * It takes the place of `after_id`, else it goes right under `before_id`.
 * Both null: the end of the column.
 */
export interface CandidatureMovePayload {
  status: CandidatureStatus
  before_id: string | null
  after_id: string | null
}

/** Placement the API actually applied, used to reconcile without a refetch. */
export interface CandidatureMoveResponse {
  message: string
  status: CandidatureStatus
  position: number
}

/**
 * The board as `GET /api/kanban` delivers it — grouped and ordered server-side.
 *
 * Every column is always present, even empty: a column that vanished with its
 * last card would leave nowhere to drop one back into.
 */
export interface KanbanBoardResponse {
  columns: Record<CandidatureStatus, BoardCard[]>
}

// ─── Analyse ─────────────────────────────────────────────────────────────────

export type RecommendationType = "warning" | "success" | "info"
export type RecommendationImpact = "high" | "medium" | "low"

export interface Recommendation {
  type: RecommendationType
  title: string
  description: string
  impact: RecommendationImpact
}

export interface Analyse {
  id: string
  /** Null when it ran on a file that was not kept. */
  cv_id?: string | null
  job_description?: string | null
  score_global: number
  score_ats: number
  score_competences: number
  score_experience: number
  keywords_found: string[]
  keywords_missing: string[]
  recommandations: Recommendation[]
  /** The chat about this analysis, once a question has been asked. */
  conversation_id?: string | null
}

// ─── SSE Events ──────────────────────────────────────────────────────────────

export type AnalyseStep = "parsing" | "ats" | "scoring" | "recommendations"

export interface SSEProgressEvent {
  type: "progress"
  step: AnalyseStep
  progress: number
  /** `keywords_found` comes with the "ats" step. */
  data: Record<string, unknown> & { keywords_found?: string[] }
}

export interface SSEResultEvent {
  type: "result"
  score_global: number
  score_ats: number
  score_competences: number
  score_experience: number
  keywords_found: string[]
  keywords_missing: string[]
  recommandations: Recommendation[]
  analyse_id?: string
}

export interface SSEErrorEvent {
  type: "error"
  message: string
  error_code: string
  /** The three below come with the code AI_PROVIDER_ERROR: what is wrong, whose fault, and when. */
  cause?: string
  provider?: AIProvider
  step?: AnalyseStep | null
}

export interface SSEDoneEvent {
  type: "done"
  analyse_id: string
}

export interface ChatMessageSSEStepEvent {
  // "reasoning" only comes from a model that thinks: start → reasoning* → token* → complete.
  type: "start" | "reasoning" | "token" | "complete" | "error"
  conversation_id: string
  message: string | null
  error?: string
  /** Same codes as the test of an AI service. */
  error_code?: string
  data?: {
    id: string
    chunk: string | null
    content: string
    /**
     * The thinking so far, on "reasoning" frames, and whole on "complete".
     * Absent for a model that does not think, and on "token" frames.
     */
    reasoning?: string
    role: "user" | "assistant"
    timestamp: string
  }
  complete?: boolean
}

export type SSEEvent = SSEProgressEvent | SSEResultEvent | SSEErrorEvent | SSEDoneEvent

// ─── API responses ───────────────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  page_size: number
  pages: number
}

export interface ApiError {
  error: {
    code: string
    message: string
    context: Record<string, unknown>
  }
  request_id: string
}



// ─── Settings ──────────────────────────────────────────────────────────────

export interface Profile {
  id: string
  user_id: string
  first_name: string
  last_name: string
  professional_title: string
  avatar_url: string
  ai_provider: AIProvider
  ai_model: string
  preferred_language: "fr" | "en"
  ats_threshold: number
  recommendation_detail: "concise" | "detailed"
  is_active: boolean
  created_at: string
  updated_at: string
}


export interface CustomUserSession {
  user: {
    id: string;
    email: string;
    name: string;
    image: string | null | undefined;
    api: {
      token: string | null | undefined;
      expires_at: string | null | undefined;
    };
    createdAt: Date;
    updatedAt: Date;
    emailVerified: boolean;
  };
  id: string;
  createdAt: Date;
  updatedAt: Date;
  userId: string;
  expiresAt: Date;
  token: string;
  ipAddress?: string | null | undefined;
  userAgent?: string | null | undefined;
} 
