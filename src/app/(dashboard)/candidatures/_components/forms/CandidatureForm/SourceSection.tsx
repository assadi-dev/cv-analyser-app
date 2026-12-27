"use client"

import { useFormContext } from "react-hook-form"
import { Layers, Link, ExternalLink } from "lucide-react"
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
} from "@/components/ui/form"
import type { CandidatureFormValues } from "../../../_lib/candidature.schema"

const SOURCE_PLATFORMS = [
  "LinkedIn",
  "Welcome to the Jungle",
  "Indeed",
  "Monster",
  "JobTeaser",
  "Autre",
]

const SELECT_TRIGGER_CLS = "h-[38px] rounded-[8px] bg-surface-muted border-input text-[12px] text-text-secondary focus:ring-2 focus:ring-ring focus:ring-offset-0"
const SELECT_CONTENT_CLS = "bg-white border-border rounded-[8px] shadow-[var(--shadow-md)]"
const SELECT_ITEM_CLS = "text-[12px] text-text-secondary focus:bg-secondary focus:text-primary cursor-pointer"
const FIELD_CLS = "h-[38px] rounded-[8px] bg-surface-muted border-input text-[12px] text-text-secondary placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-0"

interface SourceSectionProps {
  /** Hide the "Nom de l'offre" input. Shown by default. */
  showOfferName?: boolean
}

export function SourceSection({ showOfferName = true }: SourceSectionProps) {
  const form = useFormContext<CandidatureFormValues>()

  return (
    <div className="flex flex-col gap-3">
      <p className="text-[12px] font-bold text-text-secondary tracking-[0.3px]">Source de l'offre</p>

      <div className="flex gap-2">
        <FormField
          control={form.control}
          name="source_platform"
          render={({ field }) => (
            <FormItem className="w-[150px] shrink-0 space-y-0">
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger className={SELECT_TRIGGER_CLS}>
                    <div className="flex items-center gap-1.5 flex-1 min-w-0">
                      <Layers size={13} className="text-primary shrink-0" />
                      <SelectValue />
                    </div>
                  </SelectTrigger>
                </FormControl>
                <SelectContent className={SELECT_CONTENT_CLS}>
                  {SOURCE_PLATFORMS.map((p) => (
                    <SelectItem key={p} value={p} className={SELECT_ITEM_CLS}>{p}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormItem>
          )}
        />

        {showOfferName && (
          <FormField
            control={form.control}
            name="source_name"
            render={({ field }) => (
              <FormItem className="flex-1 space-y-0">
                <FormControl>
                  <Input
                    placeholder="Nom de l'offre (optionnel)"
                    className={FIELD_CLS}
                    {...field}
                  />
                </FormControl>
              </FormItem>
            )}
          />
        )}
      </div>

      <FormField
        control={form.control}
        name="source_url"
        render={({ field }) => (
          <FormItem className="space-y-0">
            <FormControl>
              <div className="flex items-center gap-2 h-[38px] px-3 rounded-[8px] bg-surface-muted border border-input focus-within:ring-2 focus-within:ring-ring">
                <Link size={13} className="text-muted-foreground shrink-0" />
                <input
                  {...field}
                  placeholder="https://linkedin.com/jobs/..."
                  className="flex-1 text-[12px] text-text-secondary placeholder:text-muted-foreground bg-transparent outline-none"
                />
                <button
                  type="button"
                  className="w-[26px] h-[26px] rounded-[6px] bg-secondary flex items-center justify-center shrink-0"
                >
                  <ExternalLink size={12} className="text-primary" />
                </button>
              </div>
            </FormControl>
          </FormItem>
        )}
      />
    </div>
  )
}
