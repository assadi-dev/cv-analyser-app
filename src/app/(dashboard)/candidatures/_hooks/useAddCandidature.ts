"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { logError } from "@/lib/logger"
import { useToast } from "@/hooks/useToast"
import {
  CANDIDATURES_QUERY_KEY,
  createCandidature,
  type CreateCandidaturePayload,
} from "../_api/candidatures.api"
import type { CandidatureFormValues } from "../_lib/candidature.schema"
import type { PaginatedResponse, CandidatureSummary } from "@/types"

function toPayload(values: CandidatureFormValues): CreateCandidaturePayload {
  return {
    company_name:    values.company_name,
    company_city:    values.company_city || null,
    job_title:       values.job_title,
    contract_type:   values.contract_type,
    work_mode:       values.work_mode,
    source_platform: values.source_platform || null,
    source_name:     values.source_name || null,
    source_url:      values.source_url || null,
    status:          values.status,
    notes:           values.notes || null,
    cv_id:           values.cv_id || null,
    analyse_id:      values.analyse_id || null,
    job_description: values.job_description,
    contacts:        values.contacts,
  }
}

export function useAddCandidature() {
  const queryClient = useQueryClient()
  const toast = useToast()

  return useMutation({
    mutationFn: (values: CandidatureFormValues) =>
      createCandidature(toPayload(values)),
    onSuccess: (newItem) => {
      queryClient.setQueriesData<PaginatedResponse<CandidatureSummary>>(
        { queryKey: [CANDIDATURES_QUERY_KEY] },
        (old) => {
          if (!old) return old
          return {
            ...old,
            items: [newItem, ...old.items],
            total: old.total + 1,
          }
        }
      )
      queryClient.invalidateQueries({ queryKey: [CANDIDATURES_QUERY_KEY] })
      toast.success("Candidature ajoutée")
    },
    onError: (error) => {
      logError(error, "useAddCandidature")
      toast.error("Impossible d'ajouter la candidature")
    },
  })
}
