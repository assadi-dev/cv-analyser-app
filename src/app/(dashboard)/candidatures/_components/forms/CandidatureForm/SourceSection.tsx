"use client"

import { useFormContext } from "react-hook-form"
import { Layers, Link, ExternalLink } from "lucide-react"
import { Input } from "@/components/ui/input"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"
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

const PLATFORM_OPTIONS = SOURCE_PLATFORMS.map((p) => ({ value: p, label: p }))

interface SourceSectionProps {
  /** Hide the "Nom de l'offre" input. Shown by default. */
  showOfferName?: boolean
}

export function SourceSection({ showOfferName = true }: SourceSectionProps) {
  const form = useFormContext<CandidatureFormValues>()

  return (
    <div className="flex flex-col gap-3">
      <p className="text-[12px] font-bold text-text-secondary tracking-[0.3px]">Source de l'offre</p>

      <div className="flex flex-col gap-2 sm:flex-row">
        <FormField
          control={form.control}
          name="source_platform"
          render={({ field }) => (
            <FormItem className="shrink-0 space-y-0 sm:w-45">
              <Select items={PLATFORM_OPTIONS} onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger aria-label="Plateforme">
                    <Layers className="text-primary" />
                    <SelectValue />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {PLATFORM_OPTIONS.map((o) => (
                    <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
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
                    aria-label="Nom de l'offre"
                    placeholder="Nom de l'offre (optionnel)"
                   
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
            <InputGroup>
              <InputGroupAddon>
                <Link />
              </InputGroupAddon>
              <FormControl>
                <InputGroupInput {...field} aria-label="Lien de l'offre" placeholder="https://linkedin.com/jobs/..." />
              </FormControl>
              <InputGroupAddon align="inline-end">
                <InputGroupButton aria-label="Ouvrir le lien">
                  <ExternalLink />
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
          </FormItem>
        )}
      />
    </div>
  )
}
