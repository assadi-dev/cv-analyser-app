"use client"

import { Zap } from "lucide-react"
import { AiServiceFields } from "@/components/ai-provider/AiServiceFields"
import { ServiceStatusLine } from "@/components/ai-provider/ServiceStatusLine"
import { Button } from "@/components/ui/Button"
import { Form } from "@/components/ui/form"
import type { AiSettingsState } from "@/hooks/useAiSettings"
import { SettingsCard } from "../SettingsCard"
import { APP_NAME } from "@/lib/app-name"

interface AiServiceSettingsFormProps {
  state: AiSettingsState
  allowLocal: boolean
}

export function AiServiceSettingsForm({ state, allowLocal }: AiServiceSettingsFormProps) {
  const { form, saved, isDirty, isKeyKept, status, statusRef, submitRef, submit, cancel, replaceKey } = state
  const isTesting = status.step === "testing"
  const willSave = isDirty || !saved

  return (
    <Form {...form}>
      <form onSubmit={submit} noValidate>
        <SettingsCard
          title="Service d'IA"
          description={`${APP_NAME} analyse vos CV avec votre propre accès à l'un de ces services.`}
          footer={
            <>
              <div className="min-w-0 flex-1 basis-60 has-[>:empty]:hidden">
                <ServiceStatusLine ref={statusRef} status={status} />
              </div>
              {saved && isDirty && <Button variant="outline" onClick={cancel} disabled={isTesting}>Annuler</Button>}
              <Button ref={submitRef} type="submit" variant={willSave ? "primary" : "outline"} loading={isTesting}>
                {!isTesting && <Zap aria-hidden="true" />}
                {willSave ? "Enregistrer et tester" : "Tester la connexion"}
              </Button>
            </>
          }
        >
          <div className="flex flex-col gap-5 pb-1">
            <AiServiceFields
              allowLocal={allowLocal}
              disabled={isTesting}
              saved={saved}
              isKeyKept={isKeyKept}
              onReplaceKey={replaceKey}
            />
          </div>
        </SettingsCard>
      </form>
    </Form>
  )
}
