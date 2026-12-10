"use client"

import { useQuery } from "@tanstack/react-query"
import { fetchAnalyseDetails } from "../_api/chat-message.api"
import { ANALYSE_DETAILS_QUERY_KEY } from "../_api/queries"
import { defaultAnalyseApiResponse } from "../_api/initialState"

export const useRetrieveAnalyses = ({ analyse_id }: { analyse_id: string | null }) => {
    // Always called, never behind an early return: the id can arrive after the
    // first render (e.g. read off a candidature once it has loaded), and a hook
    // that appears between two renders makes React throw.
    const { data: analyse, isLoading, error } = useQuery({
        queryKey: [ANALYSE_DETAILS_QUERY_KEY, analyse_id],
        queryFn: async () => await fetchAnalyseDetails(analyse_id ?? ""),
        enabled: !!analyse_id,
    })

    if (!analyse_id) {
        return { analyse: defaultAnalyseApiResponse, isLoading: false, error: null }
    }

    return { analyse, isLoading, error }
}
