import type { Analyse } from "@/types"

export const OFFER = `Développeur backend Python, Nantes

Vous fiabilisez les traitements avec Airflow et déployez sur Kubernetes. Airflow est au cœur du poste.
5 ans de Python, tests automatisés.`

export const analyse: Analyse = {
  id: "analyse-1",
  cv_id: "cv-1",
  job_description: OFFER,
  score_global: 78,
  score_ats: 74,
  score_competences: 71,
  score_experience: 88,
  // As the API gives them: without accents nor capitals.
  keywords_found: ["python", "tests"],
  keywords_missing: ["kubernetes", "airflow"],
  recommandations: [
    { type: "warning", title: "Précisez l'orchestration", description: "Si vous avez utilisé Airflow, nommez-le.", impact: "high" },
    { type: "success", title: "Un point fort", description: "Citez vos années de pratique dès l'accroche.", impact: "medium" },
  ],
  conversation_id: null,
}
