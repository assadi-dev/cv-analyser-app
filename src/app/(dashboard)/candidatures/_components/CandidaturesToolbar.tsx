"use client"

import { Columns3, List, Search } from "lucide-react"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Segmented, SegmentedItem } from "@/components/ui/segmented"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, type SelectOption } from "@/components/ui/select"
import type { ContractType } from "@/types"
import type { CandidaturesParams } from "../_hooks/useCandidaturesParams"
import { CONTRACTS } from "../_lib/choices"
import type { CardSort } from "../_lib/filter-cards"

const ALL = "all"

const CONTRACT_OPTIONS: SelectOption<ContractType | typeof ALL>[] = [
  { value: ALL, label: "Tous les contrats" },
  ...CONTRACTS.map((contract) => ({ value: contract, label: contract })),
]

const SORT_OPTIONS: SelectOption<CardSort>[] = [
  { value: "date", label: "Plus récentes" },
  { value: "score", label: "Meilleur score" },
  { value: "company", label: "Entreprise" },
]

/** What is shown, and how. The search and the contract apply to both views, the sort to the list only. */
export function CandidaturesToolbar({ params }: { params: CandidaturesParams }) {
  return (
    <div className="arrive rang-1 flex flex-wrap items-center gap-3">
      <InputGroup className="sm:w-auto sm:min-w-44 sm:flex-1 lg:w-80 lg:flex-none">
        <InputGroupAddon>
          <Search aria-hidden="true" />
        </InputGroupAddon>
        <InputGroupInput
          id="candidatures-search"
          type="search"
          aria-label="Rechercher une candidature"
          placeholder="Rechercher"
          autoComplete="off"
          value={params.search}
          onChange={(event) => params.setSearch(event.target.value)}
        />
      </InputGroup>

      {/* A fixed id: the one Base UI generates sometimes differs between the server and the browser. */}
      <Select<ContractType | typeof ALL>
        id="candidatures-contract"
        items={CONTRACT_OPTIONS}
        value={params.contract ?? ALL}
        onValueChange={(value) => params.setContract(value === ALL ? null : value)}
      >
        <SelectTrigger aria-label="Type de contrat" className="w-auto max-sm:flex-1">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {CONTRACT_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      {params.view === "list" && (
        <Select id="candidatures-sort" items={SORT_OPTIONS} value={params.sort} onValueChange={(sort) => sort && params.setSort(sort)}>
          <SelectTrigger aria-label="Trier" className="w-auto max-sm:flex-1">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      <Segmented aria-label="Affichage" value={params.view} onValueChange={params.setView} className="bg-secondary sm:ml-auto sm:w-56">
        <SegmentedItem value="list" className="inline-flex items-center justify-center gap-2 px-3.5 text-[15px] max-sm:text-[15px]">
          <List className="size-4.5 shrink-0" aria-hidden="true" />
          Tableau
        </SegmentedItem>
        <SegmentedItem value="board" className="inline-flex items-center justify-center gap-2 px-3.5 text-[15px] max-sm:text-[15px]">
          <Columns3 className="size-4.5 shrink-0" aria-hidden="true" />
          Kanban
        </SegmentedItem>
      </Segmented>
    </div>
  )
}
