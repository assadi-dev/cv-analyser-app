"use client"

import { useId, useRef, useState } from "react"
import { ArrowRight } from "lucide-react"
import { Stepper } from "@/components/steps/Stepper"
import { StepTransition } from "@/components/steps/StepTransition"
import { Button } from "@/components/ui/Button"
import { Modal } from "@/components/ui/Modal"
import { useAiSettings } from "@/hooks/useAiSettings"
import { findVisible } from "@/lib/focus"
import type { User } from "@/types"
import { useTitleForm } from "../../_hooks/useTitleForm"
import type { SetupWindowStep, SetupWindowStepId } from "../../_lib/setup-window"
import { ServiceForm } from "../forms/ServiceForm"
import { TitleForm } from "../forms/TitleForm"
import { ServiceActions } from "./ServiceActions"

const INTRO: Record<SetupWindowStepId, { title: string; text: string }> = {
  title: { title: "Quel est votre métier ?", text: "Il s'affiche sur votre profil." },
  service: { title: "Quel service d'IA utiliser ?", text: "Il compare vos CV aux offres. Le modèle et la clé peuvent attendre." },
}

// The button that opened it may be done with: on to what comes next.
const finalFocus = () => findVisible("[data-next-step]") ?? document.getElementById("contenu") ?? true

interface SetupModalProps {
  firstName: string
  /** One or two, never none. */
  steps: SetupWindowStep[]
  profil: User
  allowLocal: boolean
  onClose: () => void
}

/** Always open: mount it to show it. Every step can be skipped, and each one is saved on its own. */
export function SetupModal({ firstName, steps, profil, allowLocal, onClose }: SetupModalProps) {
  const formId = useId()
  const stepRef = useRef<HTMLDivElement>(null)
  // `direction`: which way the step slides.
  const [{ index, direction }, setStep] = useState({ index: 0, direction: 1 })
  const { id } = steps[index]!
  const isLast = index === steps.length - 1

  function goTo(next: number) {
    if (next === index) return
    setStep({ index: next, direction: next > index ? 1 : -1 })
    // The button pressed is gone, and the new step is to be read out.
    stepRef.current?.focus()
  }
  const goOn = () => (isLast ? onClose() : goTo(index + 1))

  const title = useTitleForm(profil.professional_title, goOn)
  const service = useAiSettings(profil)
  const isBusy = title.isPending || service.status.step === "testing"

  return (
    <Modal
      open
      onClose={onClose}
      title={firstName ? `Bienvenue, ${firstName}` : "Bienvenue"}
      description={`${steps.length > 1 ? "Deux réglages" : "Un réglage"} pour bien démarrer. Vous pouvez y revenir plus tard.`}
      steps={steps.length > 1 && <Stepper steps={steps} currentIndex={index} onStepClick={(next) => !isBusy && goTo(next)} />}
      // A click beside it must not lose a key that was just pasted.
      locked={isBusy || "outside"}
      finalFocus={finalFocus}
      className="max-w-[42rem]"
      footer={
        id === "title" ? (
          <div className="flex flex-1 flex-wrap justify-end gap-3 max-sm:flex-col-reverse">
            <Button size="lg" variant="outline" disabled={title.isPending} onClick={goOn}>Passer</Button>
            <Button size="lg" type="submit" form={`${formId}-title`} loading={title.isPending}>
              {isLast ? "Enregistrer" : "Continuer"}
              {!isLast && <ArrowRight aria-hidden="true" />}
            </Button>
          </div>
        ) : (
          <ServiceActions formId={`${formId}-service`} state={service} onClose={onClose} />
        )
      }
    >
      <div ref={stepRef} tabIndex={-1} role="group" aria-label={INTRO[id].title} className="overflow-x-clip outline-none">
        <StepTransition stepKey={id} direction={direction}>
          <div className="flex flex-col gap-1">
            <h3 className="text-xl leading-snug font-bold">{INTRO[id].title}</h3>
            <p className="text-pretty text-muted-foreground">{INTRO[id].text}</p>
          </div>
          {id === "title" ? (
            <TitleForm id={`${formId}-title`} form={title.form} onSubmit={title.submit} />
          ) : (
            <ServiceForm id={`${formId}-service`} state={service} allowLocal={allowLocal} />
          )}
        </StepTransition>
      </div>
    </Modal>
  )
}
