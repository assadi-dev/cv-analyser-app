"use client"

import type { ReactNode } from "react"
import { StepTransition } from "@/components/steps/StepTransition"
import { Stepper } from "@/components/steps/Stepper"
import { Form } from "@/components/ui/form"
import type { BoardCard } from "@/types"
import type { CandidatureWizard } from "../../../_hooks/useCandidatureWizard"
import type { CandidatureStepId } from "../../../_lib/candidature-steps"
import { CompanyStep } from "./CompanyStep"
import { ContactsStep } from "./ContactsStep"
import { CvStep } from "./CvStep"
import { NotesStep } from "./NotesStep"
import { OfferStep } from "./OfferStep"

interface CandidatureFormProps {
  formId: string
  wizard: CandidatureWizard
  currentJobBoard?: BoardCard["job_board"]
}

export function CandidatureForm({ formId, wizard, currentJobBoard }: CandidatureFormProps) {
  const { form, mode, steps, stepIndex, current, direction, stepRef, cvImport, goTo, submit } = wizard

  const content: Record<CandidatureStepId, ReactNode> = {
    offer: <OfferStep />,
    cv: <CvStep cvImport={cvImport} />,
    company: <CompanyStep currentJobBoard={currentJobBoard} />,
    contacts: <ContactsStep />,
    notes: <NotesStep />,
  }

  return (
    <Form {...form}>
      <form
        id={formId}
        noValidate
        onSubmit={(event) => {
          // In the page of an analysis, the modal sits inside another form for React.
          event.stopPropagation()
          void submit(event)
        }}
        onPaste={(event) => {
          const file = current.id === "cv" ? event.clipboardData.files[0] : undefined
          if (!file) return
          event.preventDefault()
          void cvImport.importFile(file)
        }}
        className="flex h-full min-h-0 flex-col"
      >
        <Stepper steps={steps} currentIndex={stepIndex} isFree={mode === "edit"} onStepClick={goTo} />
        <div
          ref={stepRef}
          role="group"
          tabIndex={-1}
          aria-label={`Étape ${stepIndex + 1} sur ${steps.length}, ${current.label}`}
          className="relative min-h-0 flex-1 overflow-hidden outline-none"
        >
          <StepTransition stepKey={current.id} direction={direction} className="h-full overflow-y-auto">
            {content[current.id]}
          </StepTransition>
        </div>
        {/* Gives Enter something to press on every step. The visible buttons are in the footer. */}
        <button type="submit" hidden tabIndex={-1} aria-hidden="true" />
      </form>
    </Form>
  )
}
