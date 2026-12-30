import { api } from "@/lib/api"

export interface SavedTitle {
  professional_title: string | null
}

export const saveTitle = (professional_title: string): Promise<SavedTitle> =>
  api.patch<SavedTitle>("/api/preferences/profile", { professional_title })

export const markWelcomeSeen = () => api.post<void>("/api/preferences/welcome-seen", {})
