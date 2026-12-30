"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { useCvImport } from "@/hooks/useCvImport"
import { usePastedFile } from "@/hooks/usePastedFile"
import { focusVisible } from "@/lib/focus"
import { logError } from "@/lib/logger"
import { useAnalyseStore, type AnalyseFormStep } from "@/store/analyse.store"
import type { CVSummary } from "@/types"
import { analyseFormSchema, type AnalyseFormValues } from "../_lib/analyse-form.schema"
import { EXAMPLE_OFFER } from "../_lib/example-offer"
import { useRunAnalysis } from "./useRunAnalysis"

/** The CV, then the offer. Kept in the store as they are entered, so that leaving the page loses nothing. */
export function useAnalyseForm(cvs: CVSummary[]) {
  const draft = useAnalyseStore((state) => state.draft)
  const step = useAnalyseStore((state) => state.step)
  const rejectedCv = useAnalyseStore((state) => state.rejectedCv)
  const setDraft = useAnalyseStore((state) => state.setDraft)
  const setStep = useAnalyseStore((state) => state.setStep)
  const run = useRunAnalysis()
  const stepRef = useRef<HTMLDivElement>(null)
  /** Which way the step slides. */
  const [direction, setDirection] = useState(1)

  const form = useForm<AnalyseFormValues>({
    resolver: zodResolver(analyseFormSchema(rejectedCv)),
    defaultValues: draft,
  })
  const { getValues, resetField, setValue, setFocus, setError, clearErrors, trigger } = form
  const save = () => setDraft(getValues())

  function chooseCv(id: string) {
    setValue("cv", id)
    clearErrors("cv")
    save()
  }

  const isOnScreen = useRef(false)
  useEffect(() => {
    isOnScreen.current = true
    return () => {
      isOnScreen.current = false
    }
  }, [])
  // Imported after the page was left: in the user's CVs, but no longer chosen here.
  const cvImport = useCvImport((id) => {
    if (!isOnScreen.current) return
    chooseCv(id)
    // The zone the file went to has changed: on to what comes next.
    if (document.activeElement === document.body) focusVisible("[data-next-step]")
  })
  const isImporting = cvImport.state.phase === "importing"
  usePastedFile(cvImport.importFile, step === "cv")

  const defaultCvId = cvs.find((cv) => cv.is_default)?.id
  useEffect(() => {
    if (defaultCvId && !getValues("cv")) resetField("cv", { defaultValue: defaultCvId })
  }, [defaultCvId, getValues, resetField])

  // Back from an analysis that could not read the CV.
  useEffect(() => {
    if (!rejectedCv || getValues("cv") !== rejectedCv.cv) return
    setError("cv", { message: rejectedCv.message })
    setFocus("cv")
  }, [rejectedCv, getValues, setError, setFocus])

  function goTo(next: AnalyseFormStep) {
    if (next === step) return
    setDirection(next === "offer" ? 1 : -1)
    setStep(next)
    // The button pressed is gone, and the new step is to be read out.
    stepRef.current?.focus()
  }

  async function goNext() {
    if (isImporting) return
    try {
      if (await trigger("cv", { shouldFocus: true })) {
        save()
        goTo("offer")
      } else if (cvs.length === 0) focusVisible("[data-cv-file]")
    } catch (error) {
      logError(error, "useAnalyseForm.goNext")
    }
  }

  // Built when sent, not while rendering: going back a step moves the focus through a ref.
  const launch = (event: FormEvent) =>
    form.handleSubmit(
      (values) => {
        setDraft(values)
        void run()
      },
      (errors) => {
        if (errors.cv) goTo("cv")
      },
    )(event)

  return {
    form,
    step,
    direction,
    stepRef,
    cvImport,
    isImporting,
    save,
    chooseCv,
    goTo,
    goNext,
    fillExample: () => {
      setValue("jobDescription", EXAMPLE_OFFER)
      clearErrors("jobDescription")
      setFocus("jobDescription")
      save()
    },
    submit: (event: FormEvent) => {
      event.preventDefault()
      // Enter in a field: to the next step, not to the end.
      void (step === "cv" ? goNext() : launch(event))
    },
  }
}

