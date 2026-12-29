import { fetchMe } from "@/api/me.api"
import { api } from "@/lib/api"

export const EMAIL_STATUS_QUERY_KEY = "email-status"

const DAY = 86_400_000

export interface EmailStatus {
  /** Before the account pauses. 0: it has. Null: nothing to confirm. */
  daysLeft: number | null
}

export async function fetchEmailStatus(): Promise<EmailStatus> {
  const { confirm_email_by: limit } = await fetchMe()
  if (!limit) return { daysLeft: null }
  return { daysLeft: Math.max(0, Math.ceil((Date.parse(limit) - Date.now()) / DAY)) }
}

export const requestVerificationLink = () => api.post<void>("/api/email-verification", {})
