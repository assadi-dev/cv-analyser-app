import { scoreColor } from "@/lib/utils"

const VERDICTS = { success: "Excellent profil", warning: "Bon profil", danger: "Profil à renforcer" } as const

export const verdictOf = (score: number) => VERDICTS[scoreColor(score)]

/** What the analysis is about, on one line. */
export const offerTitle = (offer: string | null | undefined) =>
  (offer ?? "").split("\n").map((line) => line.trim()).find(Boolean)?.replace(/\.$/, "")
