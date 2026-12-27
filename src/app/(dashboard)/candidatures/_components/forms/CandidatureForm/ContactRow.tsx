"use client"

import { useFormContext, useWatch } from "react-hook-form"
import { Trash2 } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import type { CandidatureFormValues } from "../../../_lib/candidature.schema"
import { ChoiceField } from "./ChoiceField"

const TYPES = [
  { value: "phone", label: "Téléphone" },
  { value: "email", label: "E-mail" },
]

interface ContactRowProps {
  index: number
  /** The message shared by every row. */
  errorId: string
  onRemove: () => void
}

/** Someone to write to or to call. */
export function ContactRow({ index, errorId, onRemove }: ContactRowProps) {
  const { control } = useFormContext<CandidatureFormValues>()
  const { name, contact_type } = useWatch({ control, name: `contacts.${index}` }) ?? {}
  const isEmail = contact_type === "email"

  return (
    <div
      role="group"
      aria-label={`Contact ${index + 1}`}
      className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3 rounded-[15px] bg-muted p-3 pb-4 sm:grid-cols-[minmax(0,1fr)_9rem_minmax(0,1.4fr)_auto]"
    >
      <FormField
        control={control}
        name={`contacts.${index}.name`}
        render={({ field, fieldState }) => (
          <FormItem>
            <FormLabel>Nom</FormLabel>
            <FormControl aria-describedby={fieldState.invalid ? errorId : undefined}>
              <Input autoComplete="off" maxLength={255} {...field} />
            </FormControl>
          </FormItem>
        )}
      />
      <div className="max-sm:order-1 max-sm:col-span-2">
        <ChoiceField name={`contacts.${index}.contact_type`} label="Moyen" options={TYPES} />
      </div>
      <FormField
        control={control}
        name={`contacts.${index}.value`}
        render={({ field, fieldState }) => (
          <FormItem className="max-sm:order-1 max-sm:col-span-2">
            <FormLabel>{isEmail ? "Adresse e-mail" : "Numéro"}</FormLabel>
            <FormControl aria-describedby={fieldState.invalid ? errorId : undefined}>
              <Input type={isEmail ? "email" : "tel"} autoComplete="off" maxLength={255} {...field} />
            </FormControl>
          </FormItem>
        )}
      />
      <Button variant="danger" size="icon" onClick={onRemove} aria-label={`Retirer ${name?.trim() || `le contact ${index + 1}`}`}>
        <Trash2 aria-hidden="true" />
      </Button>
    </div>
  )
}
