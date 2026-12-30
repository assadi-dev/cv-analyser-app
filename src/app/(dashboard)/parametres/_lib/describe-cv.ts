import { daysBetween, formatDay } from "@/lib/dates"
import type { CVSummary } from "@/types"

function fileType(mimeType: string): string {
  if (mimeType === "application/pdf") return "PDF"
  return mimeType.startsWith("text/") ? "Texte" : "Word"
}

const fileSize = (kb: number) =>
  kb >= 1024 ? `${(kb / 1024).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} Mo` : `${Math.max(1, kb)} Ko`

function addedOn(date: Date, today: Date): string {
  if (daysBetween(date, today) === 0) return "ajouté aujourd'hui"
  const year = date.getFullYear() === today.getFullYear() ? "" : ` ${date.getFullYear()}`
  return `ajouté le ${formatDay(date)}${year}`
}

/** "PDF, 214 Ko, ajouté le 3 décembre" */
export const describeCv = (cv: CVSummary, today = new Date()) =>
  `${fileType(cv.mime_type)}, ${fileSize(cv.file_size_kb)}, ${addedOn(new Date(cv.created_at), today)}`
