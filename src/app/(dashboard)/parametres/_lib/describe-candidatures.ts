import { counted } from "@/lib/plural"

/** `total` is unknown while it loads, or when it could not be. */
export function describeCandidatures(total: number | undefined): string {
  if (total === 0) return "Aucune candidature pour le moment"
  if (total === undefined) return "Avec leurs contacts et leurs notes. Vos CV restent."
  return `${counted(total, "candidature")}, avec ${total === 1 ? "ses contacts et ses notes" : "leurs contacts et leurs notes"}. Vos CV restent.`
}
