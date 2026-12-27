import { api } from "@/lib/api"
import type { User } from "@/types"
import type { ProfilFormValues } from "../_lib/profil.schema"

/** The user with all their settings. */
export const ME_QUERY_KEY = "me"

export const fetchMe = (): Promise<User> => api.get<User>("/api/me")

export interface UpdateProfilResponse {
  first_name: string | null
  last_name: string | null
  professional_title: string | null
}

export const updateProfil = ({ professional_title, ...names }: ProfilFormValues): Promise<UpdateProfilResponse> =>
  api.patch<UpdateProfilResponse>("/api/preferences/profile", { ...names, professional_title: professional_title || null })

export type AnalysisSettings = Pick<User, "preferred_language" | "recommendation_detail">

/** Only the settings given change. */
export const updateAnalysisSettings = (settings: Partial<AnalysisSettings>) =>
  api.patch<unknown>("/api/preferences/analysis", settings)
