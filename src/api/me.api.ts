import { api } from "@/lib/api"
import type { User } from "@/types"

/** The user with all their settings. */
export const ME_QUERY_KEY = "me"

export const fetchMe = (): Promise<User> => api.get<User>("/api/me")
