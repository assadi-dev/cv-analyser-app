"use client"

import { AiServiceFields } from "@/components/ai-provider/AiServiceFields"
import { Form } from "@/components/ui/form"
import type { AiSettingsState } from "@/hooks/useAiSettings"

interface ServiceFormProps {
  id: string
  state: AiSettingsState
  allowLocal: boolean
}

export function ServiceForm({ id, state, allowLocal }: ServiceFormProps) {
  return (
    <Form {...state.form}>
      <form id={id} onSubmit={state.submit} noValidate className="flex flex-col gap-5">
        <AiServiceFields
          allowLocal={allowLocal}
          disabled={state.status.step === "testing"}
          saved={state.saved}
          isKeyKept={state.isKeyKept}
          onReplaceKey={state.replaceKey}
        />
      </form>
    </Form>
  )
}
