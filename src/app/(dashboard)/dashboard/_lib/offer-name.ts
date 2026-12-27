import type { ScorePoint } from "@/api/stats.api"

/** What an analysis was about. It has no company until it is attached to an application. */
export const offerName = ({ company_name, job_title }: ScorePoint) => company_name ?? job_title ?? "Analyse seule"
