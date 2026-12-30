"use client"

import { useState } from "react"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { JOB_BOARDS_QUERY_KEY, searchJobBoards, type JobBoardSort } from "@/api/job-boards.api"
import { useDebouncedValue } from "@/hooks/useDebouncedValue"

/** The page of job boards the settings show. A new search or sort starts again from the first one. */
export function useJobBoardSearch() {
  const [search, setSearch] = useState("")
  const [sort, setSort] = useState<JobBoardSort>("name")
  const [asked, setPage] = useState(1)
  const q = useDebouncedValue(search.trim(), 300)

  const { data, isLoading, isError, isFetching, refetch } = useQuery({
    queryKey: [JOB_BOARDS_QUERY_KEY, "search", q, sort, asked],
    queryFn: () => searchJobBoards(q, sort, asked),
    // The page on screen stays while the next one comes.
    placeholderData: keepPreviousData,
  })
  // The last one of its page was deleted.
  if (data && !isFetching && asked > data.pages) setPage(data.pages)

  return {
    search,
    setSearch: (value: string) => {
      setSearch(value)
      setPage(1)
    },
    sort,
    setSort: (value: JobBoardSort) => {
      setSort(value)
      setPage(1)
    },
    setPage,
    result: data,
    isSearching: q !== "",
    isLoading,
    isError,
    isFetching,
    refetch,
  }
}
