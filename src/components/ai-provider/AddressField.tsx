"use client"

import { useFormContext } from "react-hook-form"
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import type { AIProviderConfig } from "@/lib/ai-provider/config"
import type { AiServiceFormValues } from "@/lib/ai-provider/schema"

export function AddressField({ provider }: { provider: AIProviderConfig }) {
  const { control } = useFormContext<AiServiceFormValues>()
  const isCustom = provider.id === "custom"

  return (
    <FormField
      control={control}
      name="ai_base_url"
      render={({ field, fieldState }) => (
        <FormItem>
          <FormLabel>{isCustom ? "Endpoint (adresse de l'API)" : "Adresse du serveur"}</FormLabel>
          <FormControl>
            <Input
              type="url"
              inputMode="url"
              autoComplete="off"
              spellCheck={false}
              placeholder={provider.defaultBaseUrl ?? "https://api.example.com/v1"}
              {...field}
            />
          </FormControl>
          {isCustom && !fieldState.error && (
            <FormDescription>Une API compatible avec celle d&apos;OpenAI. L&apos;adresse finit souvent par /v1.</FormDescription>
          )}
          <FormMessage />
        </FormItem>
      )}
    />
  )
}
