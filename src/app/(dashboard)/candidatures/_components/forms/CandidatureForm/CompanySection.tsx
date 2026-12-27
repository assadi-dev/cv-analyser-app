"use client"

import { useFormContext } from "react-hook-form"
import { Building2 } from "lucide-react"
import { Input } from "@/components/ui/input"
import {
  FormField,
  FormItem,
  FormControl,
  FormMessage,
} from "@/components/ui/form"
import type { CandidatureFormValues } from "../../../_lib/candidature.schema"

export function CompanySection() {
  const form = useFormContext<CandidatureFormValues>()

  return (
    <div className="flex flex-col gap-3">
      <p className="text-[12px] font-bold text-text-secondary tracking-[0.3px]">Entreprise</p>

      <div className="flex gap-[10px]">
        <div className="w-[44px] h-[44px] rounded-[10px] bg-neutral-light border border-border flex items-center justify-center shrink-0">
          <Building2 size={20} className="text-muted-foreground" />
        </div>

        <div className="flex flex-col gap-2 flex-1 min-w-0">
          <FormField
            control={form.control}
            name="company_name"
            render={({ field }) => (
              <FormItem className="space-y-1">
                <FormControl>
                  <Input aria-label="Nom de l'entreprise" placeholder="Nom de l'entreprise" {...field} />
                </FormControl>
                <FormMessage className="text-[11px]" />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="company_city"
            render={({ field }) => (
              <FormItem className="space-y-0">
                <FormControl>
                  <Input aria-label="Ville" placeholder="Ville" {...field} />
                </FormControl>
              </FormItem>
            )}
          />
        </div>
      </div>
    </div>
  )
}
