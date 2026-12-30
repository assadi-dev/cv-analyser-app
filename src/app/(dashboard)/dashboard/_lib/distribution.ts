import type { Distribution } from "@/api/stats.api"
import { counted, plural } from "@/lib/plural"

const MAX_ROWS = 5

export interface DistributionWords {
  /** "lieu", as in "1 offre sans lieu". */
  noun: string
  /** Several of them. */
  nouns: string
  article: "un" | "une"
  /** How the first one is named in a sentence: "Le CDI". Its own label by default. */
  names?: Record<string, string>
}

export interface DistributionView {
  description: string
  rows: { label: string; count: number; ratio: number }[]
  footer: string
}

export function describeDistribution({ items, unknown }: Distribution, words: DistributionWords): DistributionView {
  const known = items.reduce((sum, { count }) => sum + count, 0)
  // Nothing known: rows of zeros would say something else.
  if (known === 0) {
    const e = words.article === "une" ? "e" : ""
    return {
      description: unknown > 0 ? `Aucun${e} ${words.noun} renseigné${e} pour le moment.` : "Aucune offre suivie pour le moment.",
      rows: [],
      footer: unknown > 0 ? describeMissing(unknown, words) : "",
    }
  }

  const total = known + unknown
  const highest = Math.max(...items.map(({ count }) => count))
  const leaders = items.filter(({ count }) => count === highest)
  const [first] = leaders
  const hidden = items.slice(MAX_ROWS).filter(({ count }) => count > 0).length

  return {
    description:
      first && leaders.length === 1
        ? `${words.names?.[first.label] ?? first.label} en tête, ${counted(highest, "offre")} sur ${total}.`
        : `${counted(known, "offre")} ${plural(known, "renseignée")} sur ${total}.`,
    rows: items.slice(0, MAX_ROWS).map((item) => ({ ...item, ratio: item.count / highest })),
    footer: [hidden > 0 && `${counted(hidden, `autre ${words.noun}`, `autres ${words.nouns}`)}.`, describeMissing(unknown, words)]
      .filter(Boolean)
      .join(" "),
  }
}

const describeMissing = (unknown: number, { noun, article }: DistributionWords) =>
  unknown > 0 ? `${counted(unknown, "offre")} sans ${noun}.` : `Toutes les offres ont ${article} ${noun}.`
