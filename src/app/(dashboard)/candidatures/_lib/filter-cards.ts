import type { BoardCard, ContractType } from "@/types"

export const SORTS = ["date", "score", "company"] as const
export type CardSort = (typeof SORTS)[number]

export interface CardFilter {
  search: string
  contract: ContractType | null
}

/** Without case nor accents: "evry" finds "Évry". */
const plain = (text: string) => text.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "")

export function filterCards(cards: BoardCard[], { search, contract }: CardFilter): BoardCard[] {
  const words = plain(search).split(/\s+/).filter(Boolean)
  return cards.filter((card) => {
    if (contract && card.contract_type !== contract) return false
    const text = plain(`${card.company_name} ${card.job_title} ${card.company_city ?? ""}`)
    return words.every((word) => text.includes(word))
  })
}

const newestFirst = (a: BoardCard, b: BoardCard) => Date.parse(b.created_at) - Date.parse(a.created_at)

const COMPARE: Record<CardSort, (a: BoardCard, b: BoardCard) => number> = {
  date: newestFirst,
  // Without a score: at the end, not among the lowest.
  score: (a, b) => (b.score ?? -1) - (a.score ?? -1) || newestFirst(a, b),
  company: (a, b) => a.company_name.localeCompare(b.company_name, "fr") || newestFirst(a, b),
}

export const sortCards = (cards: BoardCard[], sort: CardSort) => [...cards].sort(COMPARE[sort])
