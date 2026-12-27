"use client"

import { useFormContext } from "react-hook-form"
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

const CONTRACT_OPTIONS = ["CDI", "CDD", "Freelance", "Stage", "Alternance"].map((v) => ({ value: v, label: v }))

const WORK_MODE_OPTIONS = [
  { value: "remote", label: "Télétravail" },
  { value: "hybrid", label: "Hybride" },
  { value: "on-site", label: "Présentiel" },
]

export function JobSection() {
  const form = useFormContext<CandidatureFormValues>()

  return (
    <div className="flex flex-col gap-3">
      <p className="text-[12px] font-bold text-text-secondary tracking-[0.3px]">Poste</p>

      <FormField
        control={form.control}
        name="job_title"
        render={({ field }) => (
          <FormItem className="space-y-1">
            <FormControl>
              <Input aria-label="Intitulé du poste" placeholder="Intitulé du poste" {...field} />
            </FormControl>
            <FormMessage className="text-[11px]" />
          </FormItem>
        )}
      />

      <div className="flex gap-2">
        <FormField
          control={form.control}
          name="contract_type"
          render={({ field }) => (
            <FormItem className="flex-1 space-y-0">
              <Select items={CONTRACT_OPTIONS} onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger aria-label="Type de contrat">
                    <SelectValue />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {CONTRACT_OPTIONS.map((o) => (
                    <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="work_mode"
          render={({ field }) => (
            <FormItem className="flex-1 space-y-0">
              <Select items={WORK_MODE_OPTIONS} onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger aria-label="Mode de travail">
                    <SelectValue />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {WORK_MODE_OPTIONS.map((o) => (
                    <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormItem>
          )}
        />
      </div>
    </div>
  )
}
