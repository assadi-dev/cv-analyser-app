"use client"

import { useFormContext } from "react-hook-form"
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
} from "@/components/ui/form"
import { cn } from "@/lib/utils"
import type { CandidatureFormValues } from "../../../_lib/candidature.schema"

const STATUS_OPTIONS = [
  { value: "to_send",   label: "À envoyer",  dot: "bg-neutral" },
  { value: "sent",      label: "Envoyée",    dot: "bg-info" },
  { value: "interview", label: "Entretien",  dot: "bg-purple" },
  { value: "rejected",  label: "Refusée",    dot: "bg-danger" },
  { value: "accepted",  label: "Acceptée",   dot: "bg-success" },
]

const SELECT_TRIGGER_CLS = "h-[38px] rounded-[8px] bg-surface-muted border-input text-[12px] text-text-secondary focus:ring-2 focus:ring-ring focus:ring-offset-0"
const SELECT_CONTENT_CLS = "bg-white border-border rounded-[8px] shadow-[var(--shadow-md)]"
const SELECT_ITEM_CLS = "text-[12px] text-text-secondary focus:bg-secondary focus:text-primary cursor-pointer"

interface StatusSectionProps {
  /** Section title — "initial" only makes sense while creating. */
  label?: string
}

export function StatusSection({ label = "Statut initial" }: StatusSectionProps) {
  const form = useFormContext<CandidatureFormValues>()

  return (
    <div className="flex flex-col gap-3">
      <p className="text-[12px] font-bold text-text-secondary tracking-[0.3px]">{label}</p>

      <FormField
        control={form.control}
        name="status"
        render={({ field }) => (
            <FormItem className="space-y-0">
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger className={SELECT_TRIGGER_CLS}>
                    <SelectValue />
                  </SelectTrigger>
                </FormControl>
                <SelectContent className={SELECT_CONTENT_CLS}>
                  {STATUS_OPTIONS.map((o) => (
                    <SelectItem key={o.value} value={o.value} className={SELECT_ITEM_CLS}>
                      <span className="flex items-center gap-2">
                        <span className={cn("w-[7px] h-[7px] rounded-full shrink-0", o.dot)} />
                        {o.label}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormItem>
          )
        }
      />
    </div>
  )
}
