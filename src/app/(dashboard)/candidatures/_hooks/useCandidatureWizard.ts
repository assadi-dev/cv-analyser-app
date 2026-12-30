"use client"

import { useEffect, useRef, useState, type BaseSyntheticEvent } from "react"
import { useForm, type FieldErrors } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { logError } from "@/lib/logger"
import {
  candidatureCreateSchema,
  candidatureSchema,
  CANDIDATURE_FORM_DEFAULTS,
  type CandidatureFormValues,
} from "../_lib/candidature.schema"
import { CANDIDATURE_STEPS, stepIndexOf, type CandidatureMode, type CandidatureStepId } from "../_lib/candidature-steps"
import { useCvImport } from "@/hooks/useCvImport"

export interface CandidatureWizardOptions {
  mode: CandidatureMode
  onSubmit: (values: CandidatureFormValues) => void
  onClose: () => void
  /** Read once, when the wizard opens. */
  initialValues?: CandidatureFormValues
  initialStep?: CandidatureStepId
}

/** One form over five steps, and the question asked before what was typed is lost. */
export function useCandidatureWizard({
  mode,
  onSubmit,
  onClose,
  initialValues = CANDIDATURE_FORM_DEFAULTS,
  initialStep = "offer",
}: CandidatureWizardOptions) {
  const form = useForm<CandidatureFormValues>({
    resolver: zodResolver(mode === "create" ? candidatureCreateSchema : candidatureSchema),
    defaultValues: initialValues,
  })
  // `direction`: which way the step slides.
  const [step, setStep] = useState({ index: stepIndexOf(initialStep), direction: 1 })
  const [isLeaving, setIsLeaving] = useState(false)
  const stepRef = useRef<HTMLDivElement>(null)

  const cvImport = useCvImport((cvId) => {
    form.setValue("cv_id", cvId, { shouldDirty: true })
  })

  // "Suivant" checks one step without sending the form: rhf would keep its
  // messages until the end. A field in error is checked again as it is typed.
  useEffect(() => {
    const subscription = form.watch((_values, { name }) => {
      if (name && form.getFieldState(name).invalid) void form.trigger(name)
    })
    return () => subscription.unsubscribe()
  }, [form])

  // Read here, next to useForm(): the compiler would freeze it anywhere else.
  const { isDirty } = form.formState
  const isImporting = cvImport.state.phase === "importing"
  const isLast = step.index === CANDIDATURE_STEPS.length - 1
  const current = CANDIDATURE_STEPS[step.index]!

  const focusStep = () => stepRef.current?.focus()

  function goTo(index: number) {
    if (index === step.index) return
    setStep({ index, direction: index > step.index ? 1 : -1 })
    // The button pressed may be gone, and the new step is to be read out.
    focusStep()
  }

  async function goNext() {
    if (isLast || isImporting) return
    try {
      if (await form.trigger(current.fields, { shouldFocus: true })) goTo(step.index + 1)
    } catch (error) {
      logError(error, "useCandidatureWizard.goNext")
    }
  }

  function showErrors(errors: FieldErrors<CandidatureFormValues>) {
    const index = CANDIDATURE_STEPS.findIndex((candidate) => candidate.fields.some((field) => field in errors))
    if (index >= 0) goTo(index)
  }

  async function submit(event?: BaseSyntheticEvent) {
    event?.preventDefault()
    if (isLeaving || isImporting) return
    // Enter in a field: to the next step, not to the end.
    if (mode === "create" && !isLast) return goNext()
    try {
      await form.handleSubmit(onSubmit, showErrors)(event)
    } catch (error) {
      logError(error, "useCandidatureWizard.submit")
    }
  }

  function stay() {
    setIsLeaving(false)
    focusStep()
  }

  /** Escape, the cross or "Annuler". Escape again is a "no" to the question. */
  function requestClose() {
    if (!isDirty && !isImporting) onClose()
    else if (isLeaving) stay()
    else setIsLeaving(true)
  }

  return {
    form,
    mode,
    steps: CANDIDATURE_STEPS,
    stepIndex: step.index,
    direction: step.direction,
    current,
    isLast,
    isImporting,
    isLeaving,
    stepRef,
    cvImport,
    goTo,
    goNext,
    goPrevious: () => goTo(step.index - 1),
    submit,
    requestClose,
    stay,
  }
}

export type CandidatureWizard = ReturnType<typeof useCandidatureWizard>
