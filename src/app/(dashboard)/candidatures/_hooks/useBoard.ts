"use client"

import { useQuery } from "@tanstack/react-query"
import { BOARD_QUERY_KEY, fetchBoard } from "../_api/candidatures.api"

export function useBoard() {
  // Always read again: scores and candidatures also come from Analyser.
  return useQuery({ queryKey: [BOARD_QUERY_KEY], queryFn: fetchBoard, staleTime: 0 })
}
