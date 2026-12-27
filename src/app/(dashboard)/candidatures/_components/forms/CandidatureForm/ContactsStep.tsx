"use client"

import { useRef } from "react"
import { useFieldArray, useFormContext, useFormState } from "react-hook-form"
import { Plus, Users } from "lucide-react"
import { Button } from "@/components/ui/Button"
import type { CandidatureFormValues } from "../../../_lib/candidature.schema"
import { ContactRow } from "./ContactRow"

const ERROR_ID = "contacts-error"

export function ContactsStep() {
  const { control } = useFormContext<CandidatureFormValues>()
  const { errors } = useFormState({ control, name: "contacts" })
  const { fields, append, remove } = useFieldArray({ control, name: "contacts" })
  const addRef = useRef<HTMLButtonElement>(null)

  return (
    <section aria-labelledby="contacts-title" className="flex flex-1 flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 id="contacts-title" className="font-sans text-sm font-medium">Contacts (facultatif)</h3>
        {/* The name of the new contact gets the focus: `append` does it. */}
        <Button ref={addRef} variant="outline" size="sm" onClick={() => append({ name: "", contact_type: "phone", value: "" })}>
          <Plus aria-hidden="true" />
          Ajouter un contact
        </Button>
      </div>

      {fields.length === 0 && (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 rounded-[18px] border-2 border-dashed border-input/60 p-6 text-center">
          <span aria-hidden="true" className="flex size-14 items-center justify-center rounded-full bg-secondary text-primary">
            <Users className="size-7" />
          </span>
          <p className="max-w-xs text-pretty text-muted-foreground">
            Aucun contact pour l&apos;instant. Ajoutez un recruteur ou un manager à relancer.
          </p>
        </div>
      )}

      {fields.map((field, index) => (
        <ContactRow
          key={field.id}
          index={index}
          errorId={ERROR_ID}
          onRemove={() => {
            remove(index)
            addRef.current?.focus()
          }}
        />
      ))}

      {errors.contacts && (
        <p id={ERROR_ID} role="alert" className="text-sm font-medium text-destructive">
          Complétez le nom et le moyen de contact, ou retirez la ligne.
        </p>
      )}
    </section>
  )
}
