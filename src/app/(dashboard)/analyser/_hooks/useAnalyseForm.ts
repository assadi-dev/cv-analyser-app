"use client"

import { useEffect } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import type { CVSummary } from "@/types"
import { useAnalyseStore } from "@/store/analyse.store"
import { analyseFormSchema, type AnalyseFormValues } from "../_lib/analyse-form.schema"
import { EXAMPLE_OFFER } from "../_lib/example-offer"
import { useRunAnalysis } from "./useRunAnalysis"

/** The CV and the offer. Kept in the store as they are entered, so that leaving the page loses nothing. */
export function useAnalyseForm(cvs: CVSummary[]) {
  const draft = useAnalyseStore((state) => state.draft)
  const rejectedCv = useAnalyseStore((state) => state.rejectedCv)
  const setDraft = useAnalyseStore((state) => state.setDraft)
  const run = useRunAnalysis()

  const form = useForm<AnalyseFormValues>({
    resolver: zodResolver(analyseFormSchema(rejectedCv)),
    defaultValues: draft,
  })
  const { getValues, resetField, setValue, setFocus, setError } = form
  const save = () => setDraft(getValues())

  const defaultCvId = cvs.find((cv) => cv.is_default)?.id
  useEffect(() => {
    if (defaultCvId && !getValues("cv")) resetField("cv", { defaultValue: defaultCvId })
  }, [defaultCvId, getValues, resetField])

  // Back from an analysis that could not read the CV.
  useEffect(() => {
    if (!rejectedCv) return
    setError("cv", { message: rejectedCv.message })
    setFocus("cv")
  }, [rejectedCv, setError, setFocus])

  return {
    form,
    save,
    fillExample: () => {
      setValue("jobDescription", EXAMPLE_OFFER)
      form.clearErrors("jobDescription")
      setFocus("jobDescription")
      save()
    },
    submit: form.handleSubmit((values) => {
      setDraft(values)
      void run()
    }),
  }
}
