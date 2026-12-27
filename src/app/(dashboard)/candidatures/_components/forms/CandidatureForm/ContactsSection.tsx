"use client"

import { useFormContext, useFieldArray } from "react-hook-form"
import { Plus, Trash2, User, Phone, Mail } from "lucide-react"
import { Input } from "@/components/ui/input"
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

const INPUT_CLS = "h-[36px] rounded-[8px] bg-white border-input text-[12px] text-text-secondary placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-0"
const SELECT_TRIGGER_CLS = "h-[36px] rounded-[8px] bg-white border-input text-[12px] text-text-secondary focus:ring-2 focus:ring-ring focus:ring-offset-0"
const SELECT_CONTENT_CLS = "bg-white border-border rounded-[8px] shadow-[var(--shadow-md)]"
const SELECT_ITEM_CLS = "text-[12px] text-text-secondary focus:bg-secondary focus:text-primary cursor-pointer"

function ContactTypeIcon({ index }: { index: number }) {
  const { watch } = useFormContext<CandidatureFormValues>()
  const type = watch(`contacts.${index}.contact_type`)
  return type === "email"
    ? <Mail size={13} className="text-primary" />
    : <Phone size={13} className="text-primary" />
}

export function ContactsSection() {
  const form = useFormContext<CandidatureFormValues>()
  const { fields, append, remove } = useFieldArray({ control: form.control, name: "contacts" })

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center">
        <p className="text-[12px] font-bold text-text-secondary tracking-[0.3px]">Contacts</p>
        <div className="flex-1" />
        <button
          type="button"
          onClick={() => append({ name: "", contact_type: "phone", value: "" })}
          className="flex items-center gap-1 px-[10px] py-1 rounded-[6px] bg-secondary"
        >
          <Plus size={12} className="text-primary" />
          <span className="text-[11px] font-semibold text-primary">Ajouter</span>
        </button>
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
                  <FormControl>
                    <div className="flex items-center gap-2 h-[36px] px-[10px] rounded-[8px] bg-white border border-input focus-within:ring-2 focus-within:ring-ring">
                      <User size={13} className="text-muted-foreground shrink-0" />
                      <input
                        {...f}
                        placeholder="Nom du contact"
                        className="flex-1 text-[12px] text-text-secondary placeholder:text-muted-foreground bg-transparent outline-none"
                      />
                    </div>
                  </FormControl>
                  <FormMessage className="text-[11px]" />
                </FormItem>
              )}
            />
            <button
              type="button"
              onClick={() => remove(i)}
              className="w-[30px] h-[30px] rounded-[6px] bg-danger-light flex items-center justify-center shrink-0"
            >
              <Trash2 size={13} className="text-danger-text" />
            </button>
          </div>

          {/* Type + value */}
          <div className="flex gap-2">
            <FormField
              control={form.control}
              name={`contacts.${i}.contact_type`}
              render={({ field: f }) => (
                <FormItem className="w-[130px] shrink-0 space-y-0">
                  <Select onValueChange={f.onChange} value={f.value}>
                    <FormControl>
                      <SelectTrigger className={SELECT_TRIGGER_CLS}>
                        <div className="flex items-center gap-1.5 flex-1 min-w-0">
                          <ContactTypeIcon index={i} />
                          <SelectValue />
                        </div>
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className={SELECT_CONTENT_CLS}>
                      <SelectItem value="phone" className={SELECT_ITEM_CLS}>Téléphone</SelectItem>
                      <SelectItem value="email" className={SELECT_ITEM_CLS}>Email</SelectItem>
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
                      placeholder="+33 6 00 00 00 00"
                      className={INPUT_CLS}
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
