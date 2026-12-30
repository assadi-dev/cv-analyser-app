import type { Analyse } from "@/types"
import { withoutMarks } from "./markdown-text"

/** Past this many, missing keywords are summed up rather than listed. */
const MAX_KEYWORDS = 15

/**
 * A short written record of an analysis, to start a candidature's notes from.
 *
 * The analysis itself stays attached to the candidature; this is only what the
 * user can read, edit or delete in the notes field before saving.
 */
export function buildAnalyseNotes(result: Analyse): string {
  const lines = [
    `Analyse IA — score global : ${result.score_global}/100`,
    `ATS ${result.score_ats} · Compétences ${result.score_competences} · Expérience ${result.score_experience}`,
  ]

  const missing = result.keywords_missing
  if (missing.length > 0) {
    const listed = missing.slice(0, MAX_KEYWORDS).join(", ")
    const hidden = missing.length - MAX_KEYWORDS
    lines.push("", `Mots-clés manquants : ${listed}${hidden > 0 ? ` (+${hidden} autres)` : ""}`)
  }

  if (result.recommandations.length > 0) {
    lines.push("", "Recommandations :")
    for (const { title, description } of result.recommandations) {
      lines.push(`• ${withoutMarks(title)} — ${withoutMarks(description)}`)
    }
  }

  return lines.join("\n")
}
