"use client"

import { Check, Zap } from "lucide-react"
import { ServiceStatusLine } from "@/components/ai-provider/ServiceStatusLine"
import { Button } from "@/components/ui/Button"
import type { AiSettingsState } from "@/hooks/useAiSettings"

interface ServiceActionsProps {
  formId: string
  state: AiSettingsState
  onClose: () => void
}

/** What the service answers, then the way on: save and test, or leave once it is saved. */
export function ServiceActions({ formId, state: { status, statusRef, submitRef, saved, isDirty }, onClose }: ServiceActionsProps) {
  const isTesting = status.step === "testing"
  const isSaved = saved !== null && !isDirty

  return (
    <>
      <div className="w-full has-[>:empty]:hidden">
        <ServiceStatusLine ref={statusRef} status={status} />
      </div>
      <div className="flex flex-1 flex-wrap justify-end gap-3 max-sm:flex-col-reverse">
        {status.step === "ready" || status.step === "incomplete" ? (
          // It takes the focus from the button it replaces.
          <Button key="done" ref={submitRef} size="lg" onClick={onClose}>
            Terminer
            <Check aria-hidden="true" />
          </Button>
        ) : (
          <>
            <Button key="leave" size="lg" variant="outline" disabled={isTesting} onClick={onClose}>
              {isSaved && !isTesting ? "Terminer" : "Passer"}
            </Button>
            <Button key="submit" ref={submitRef} size="lg" type="submit" form={formId} loading={isTesting}>
              {!isTesting && <Zap aria-hidden="true" />}
              {isSaved && !isTesting ? "Tester la connexion" : "Enregistrer et tester"}
            </Button>
          </>
        )}
      </div>
    </>
  )
}
