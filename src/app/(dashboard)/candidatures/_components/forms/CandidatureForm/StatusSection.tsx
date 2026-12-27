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
  { value: "to_send", name: "À envoyer", dot: "bg-neutral" },
  { value: "sent", name: "Envoyée", dot: "bg-info" },
  { value: "interview", name: "Entretien", dot: "bg-purple" },
  { value: "rejected", name: "Refusée", dot: "bg-danger" },
  { value: "accepted", name: "Acceptée", dot: "bg-success" },
].map(({ value, name, dot }) => ({
  value,
  label: (
    <span className="flex items-center gap-2">
      <span className={cn("size-2 shrink-0 rounded-full", dot)} />
      {name}
    </span>
  ),
}))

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
              <Select items={STATUS_OPTIONS} onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger aria-label={label}>
                    <SelectValue />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {STATUS_OPTIONS.map((o) => (
                    <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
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
