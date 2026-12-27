"use client"

import { useFormContext } from "react-hook-form"
import { Globe } from "lucide-react"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form"
import type { AiProviderFormValues } from "../../../_lib/ai-provider.schema"

export function BaseUrlField() {
  const form = useFormContext<AiProviderFormValues>()

  return (
    <FormField
      control={form.control}
      name="ai_base_url"
      render={({ field }) => (
        <FormItem>
          <FormLabel className="text-[12px] font-semibold" style={{ color: "var(--color-text-secondary)" }}>
            URL du serveur local
          </FormLabel>
          <InputGroup>
            <InputGroupAddon>
              <Globe />
            </InputGroupAddon>
            <FormControl>
              <InputGroupInput placeholder="http://localhost:11434" {...field} />
            </FormControl>
          </InputGroup>
          <FormMessage className="text-[11px]" />
        </FormItem>
      )}
    />
  )
}
