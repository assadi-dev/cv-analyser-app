"use client"

import { ArrowLeft, ArrowRight, Zap } from "lucide-react"
import { StepTransition } from "@/components/steps/StepTransition"
import { Stepper } from "@/components/steps/Stepper"
import { Button } from "@/components/ui/Button"
import { Card } from "@/components/ui/Card"
import { Form } from "@/components/ui/form"
import { useCvs } from "@/hooks/useCvs"
import { useAnalyseStore } from "@/store/analyse.store"
import { useAnalyseForm } from "../../../_hooks/useAnalyseForm"
import { ANALYSE_FORM_STEPS } from "../../../_lib/analyse-form-steps"
import { OTHER_RUN_NOTICE_ID, OtherRunNotice } from "../../run/OtherRunNotice"
import { CvStep } from "./CvStep"
import { OfferStep } from "./OfferStep"

export function AnalyseForm() {
  const savedCvs = useCvs()
  const { form, step, direction, stepRef, cvImport, isImporting, save, chooseCv, goTo, goNext, fillExample, submit } =
    useAnalyseForm(savedCvs.cvs)
  /** An analysis goes on for another offer: one at a time. */
  const isWaiting = useAnalyseStore(({ aside }) => Boolean(aside?.run))
  const index = ANALYSE_FORM_STEPS.findIndex(({ id }) => id === step)

  return (
    <Form {...form}>
      <form onSubmit={submit} noValidate>
        <Card className="overflow-hidden p-0">
          <Stepper steps={ANALYSE_FORM_STEPS} currentIndex={index} onStepClick={(next) => goTo(ANALYSE_FORM_STEPS[next]!.id)} />
          <div
            ref={stepRef}
            role="group"
            tabIndex={-1}
            aria-label={`Étape ${index + 1} sur ${ANALYSE_FORM_STEPS.length}, ${ANALYSE_FORM_STEPS[index]?.label}`}
            className="overflow-hidden outline-none"
          >
            {/* One height for both: the buttons stay under the pointer. */}
            <StepTransition stepKey={step} direction={direction} className="min-h-[25rem]">
              {step === "cv" ? (
                <CvStep saved={savedCvs} cvImport={cvImport} onChoose={chooseCv} />
              ) : (
                <OfferStep cvs={savedCvs.cvs} onEdited={save} onFillExample={fillExample} />
              )}
            </StepTransition>
          </div>
          {/* Their own keys: one button that changed its type would launch the analysis under the click that brings the offer. */}
          <div className="flex flex-wrap gap-x-3 gap-y-4 border-t bg-muted/50 px-5 pt-4 pb-5 sm:px-6">
            {step === "offer" && isWaiting && <OtherRunNotice />}
            {step === "cv" ? (
              <Button key="next" data-next-step size="lg" className="flex-1" onClick={() => void goNext()} loading={isImporting}>
                Suivant
                <ArrowRight aria-hidden="true" />
              </Button>
            ) : (
              <>
                <Button key="previous" size="lg" variant="outline" onClick={() => goTo("cv")} aria-label="Précédent">
                  <ArrowLeft aria-hidden="true" />
                  <span className="max-sm:hidden">Précédent</span>
                </Button>
                <Button
                  key="launch"
                  type="submit"
                  size="lg"
                  className="flex-1"
                  disabled={isWaiting}
                  aria-describedby={isWaiting ? OTHER_RUN_NOTICE_ID : undefined}
                  // The second half of a double click on "Suivant".
                  onClick={(event) => event.detail > 1 && event.preventDefault()}
                >
                  <Zap aria-hidden="true" />
                  Lancer l&apos;analyse
                </Button>
              </>
            )}
          </div>
        </Card>
      </form>
    </Form>
  )
}
