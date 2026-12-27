"use client"

import { parseAsString, parseAsStringLiteral, useQueryStates } from "nuqs"
import type { CandidatureStatus, ContractType } from "@/types"
import { CONTRACTS } from "../_lib/choices"
import { SORTS, type CardSort } from "../_lib/filter-cards"
import { STATUS_VALUES } from "../_lib/statuses"

export const VIEWS = ["list", "board"] as const
export type CandidaturesView = (typeof VIEWS)[number]

/** What the page shows, kept in the address: a reload or a link gives the same thing. */
export function useCandidaturesParams() {
  const [params, setParams] = useQueryStates({
    view: parseAsStringLiteral(VIEWS).withDefault("list"),
    q: parseAsString.withDefault(""),
    contract: parseAsStringLiteral(CONTRACTS),
    sort: parseAsStringLiteral(SORTS).withDefault("date"),
    /** The tab of the list. The board always shows every status. */
    status: parseAsStringLiteral(STATUS_VALUES),
    /** The candidature whose sheet is open. */
    id: parseAsString,
  })

  return {
    view: params.view,
    search: params.q,
    contract: params.contract,
    sort: params.sort,
    status: params.status,
    openId: params.id,
    setView: (view: CandidaturesView) => void setParams({ view }),
    setSearch: (q: string) => void setParams({ q: q || null }),
    setContract: (contract: ContractType | null) => void setParams({ contract }),
    setSort: (sort: CardSort) => void setParams({ sort }),
    setStatus: (status: CandidatureStatus | null) => void setParams({ status }),
    openCard: (id: string | null) => void setParams({ id }),
    clearFilters: () => void setParams({ q: null, contract: null, status: null }),
    /** So that a candidature just added is on screen. */
    showNewest: () => void setParams({ q: null, contract: null, status: null, sort: null }),
  }
}

export type CandidaturesParams = ReturnType<typeof useCandidaturesParams>
