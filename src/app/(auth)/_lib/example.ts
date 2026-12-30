import { suggestionsFor, welcome } from "@/app/(dashboard)/analyser/_lib/chat-suggestions"
import { summarizeDemands } from "@/app/(dashboard)/analyser/_lib/demands"
import type { Demand } from "@/app/(dashboard)/analyser/_types"

/** Made-up data, shared by the still card and the animation. The sentences around it are the app's own. */

const demand = (label: string, state: Demand["state"], advice = { title: "", text: "" }): Demand => ({
  id: label.toLowerCase(),
  label,
  state,
  mentions: 1,
  advice,
})

const AIRFLOW = demand("Airflow", "todo", {
  title: "Précisez l'orchestration",
  text: "Vous citez cron pour vos traitements de nuit. Si vous avez utilisé Airflow, nommez-le.",
})

const DEMANDS = [
  demand("Python", "covered"),
  demand("FastAPI", "covered"),
  demand("PostgreSQL", "covered"),
  demand("Docker", "covered"),
  demand("Tests", "covered"),
  AIRFLOW,
  demand("Kubernetes", "todo"),
  demand("Kafka", "todo"),
]

const summary = summarizeDemands(DEMANDS)

const OFFER = { title: "Développeur backend Python", city: "Nantes" }
const SCORE = 78

export interface ExampleCandidature {
  company: string
  title: string
  contract: string
  score: number
}

export const EXAMPLE = {
  cv: { name: "cv-camille-martin.pdf", detail: "2 pages" },
  offer: OFFER,
  score: SCORE,
  summary: summary.title,
  requirements: DEMANDS.map(({ label, state }) => ({ label, covered: state === "covered" })),
  advice: AIRFLOW.advice,
  chat: {
    welcome: welcome(summary, DEMANDS.length),
    question: suggestionsFor(AIRFLOW)[0]!,
    answer: "Si vous l'avez vraiment pratiqué, voici une ligne à mettre à la place de celle sur cron :",
    line: "Orchestration des traitements de nuit avec Airflow : planification, alertes et reprise après échec.",
    added: `${AIRFLOW.label} ajouté`,
  },
  /** What each column holds at first. The totals are those of the dashboard, once the card has moved. */
  board: {
    moved: { company: "Atelier Boréal", title: OFFER.title, contract: "CDI", score: SCORE },
    sent: {
      count: 7,
      others: [
        { company: "Mirabelle", title: "Développeur Python", contract: "CDI", score: 72 },
        { company: "Groupe Alizé", title: "Ingénieur backend", contract: "CDD", score: 69 },
      ],
    },
    interview: {
      count: 2,
      others: [
        { company: "Lunaire", title: "Développeur API", contract: "CDI", score: 75 },
        { company: "Pivoine", title: "Développeur web", contract: "CDD", score: 74 },
      ],
    },
    accepted: { count: 0, others: [] },
  } satisfies Record<string, ExampleCandidature | { count: number; others: ExampleCandidature[] }>,
  dashboard: {
    scores: [57, 61, 58, 64, 66, 63, 70, 72, 69, 75, 74, 78],
    scoreTarget: 80,
    weeks: [1, 2, 1, 0, 4, 2, 1, 3],
    weekTarget: 4,
    sent: 14,
    interviews: 3,
    accepted: 1,
  },
}
