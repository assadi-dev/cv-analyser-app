"use client"

import { useFormContext, useFieldArray } from "react-hook-form"
import { Plus, Trash2, User, Phone, Mail } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/input"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  FormField,
  FormItem,
  FormControl,
  FormMessage,
} from "@/components/ui/form"
import type { CandidatureFormValues } from "../../../_lib/candidature.schema"

const CONTACT_TYPE_OPTIONS = [
  { value: "phone", label: "Téléphone" },
  { value: "email", label: "Email" },
]

function ContactTypeIcon({ index }: { index: number }) {
  const { watch } = useFormContext<CandidatureFormValues>()
  const type = watch(`contacts.${index}.contact_type`)
  return type === "email"
    ? <Mail className="text-primary" />
    : <Phone className="text-primary" />
}

export function ContactsSection() {
  const form = useFormContext<CandidatureFormValues>()
  const { fields, append, remove } = useFieldArray({ control: form.control, name: "contacts" })

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center">
        <p className="text-[12px] font-bold text-text-secondary tracking-[0.3px]">Contacts</p>
        <div className="flex-1" />
        <Button variant="secondary" size="sm" onClick={() => append({ name: "", contact_type: "phone", value: "" })}>
          <Plus /> Ajouter
        </Button>
      </div>

      {fields.length === 0 && (
        <p className="rounded-[10px] border border-dashed border-border px-4 py-6 text-center text-[12px] text-muted-foreground">
          Aucun contact pour l&apos;instant. Ajoutez un recruteur ou un
          manager à relancer.
        </p>
      )}

      {fields.map((field, i) => (
        <div
          key={field.id}
          className="flex flex-col gap-2 p-3 rounded-[10px] bg-surface-muted border border-border"
        >
          {/* Name + delete */}
          <div className="flex gap-2">
            <FormField
              control={form.control}
              name={`contacts.${i}.name`}
              render={({ field: f }) => (
                <FormItem className="flex-1 space-y-0">
                  <InputGroup>
                    <InputGroupAddon>
                      <User />
                    </InputGroupAddon>
                    <FormControl>
                      <InputGroupInput {...f} aria-label="Nom du contact" placeholder="Nom du contact" />
                    </FormControl>
                  </InputGroup>
                  <FormMessage className="text-[11px]" />
                </FormItem>
              )}
            />
            <Button variant="danger" size="icon" onClick={() => remove(i)} aria-label="Supprimer le contact">
              <Trash2 />
            </Button>
          </div>

          {/* Type + value */}
          <div className="flex flex-col gap-2 sm:flex-row">
            <FormField
              control={form.control}
              name={`contacts.${i}.contact_type`}
              render={({ field: f }) => (
                <FormItem className="shrink-0 space-y-0 sm:w-40">
                  <Select items={CONTACT_TYPE_OPTIONS} onValueChange={f.onChange} value={f.value}>
                    <FormControl>
                      <SelectTrigger aria-label="Type de contact">
                        <ContactTypeIcon index={i} />
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {CONTACT_TYPE_OPTIONS.map((o) => (
                        <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name={`contacts.${i}.value`}
              render={({ field: f }) => (
                <FormItem className="flex-1 space-y-0">
                  <FormControl>
                    <Input
                      {...f}
                      aria-label="Téléphone ou email"
                      placeholder="+33 6 00 00 00 00"
                    />
                  </FormControl>
                  <FormMessage className="text-[11px]" />
                </FormItem>
              )}
            />
          </div>
        </div>
      ))}
    </div>
  )
}
