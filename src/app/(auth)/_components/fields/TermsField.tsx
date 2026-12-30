"use client"

import { useId, type ReactNode } from "react"
import { useFormContext } from "react-hook-form"
import { Checkbox } from "@/components/ui/checkbox"
import { FormControl, FormField, FormItem, FormMessage, useFormField } from "@/components/ui/form"
import type { RegisterFormValues } from "../../_lib/auth.schema"
import { AuthLink } from "../AuthLink"

/** Around the links, not over them: following one must not tick the box. */
function TermsLabel({ children }: { children: ReactNode }) {
  const { formItemId } = useFormField()
  return <label htmlFor={formItemId} className="cursor-pointer">{children}</label>
}

/** The links open in a new tab: following one must not empty the form. */
export function TermsField() {
  const { control } = useFormContext<RegisterFormValues>()
  const textId = useId()

  return (
    <FormField
      control={control}
      name="acceptTerms"
      render={({ field: { value, onChange, ref, ...field } }) => (
        <FormItem className="gap-1">
          <div className="flex min-h-11 items-center gap-3">
            <FormControl>
              <Checkbox ref={ref} checked={value} onCheckedChange={onChange} aria-labelledby={textId} {...field} />
            </FormControl>
            <p id={textId} className="text-sm leading-snug text-pretty">
              <TermsLabel>J&apos;accepte les </TermsLabel>
              <AuthLink href="/conditions" target="_blank">
                conditions d&apos;utilisation<span className="sr-only"> (nouvel onglet)</span>
              </AuthLink>
              <TermsLabel> et la </TermsLabel>
              <AuthLink href="/confidentialite" target="_blank">
                politique de confidentialité<span className="sr-only"> (nouvel onglet)</span>
              </AuthLink>
            </p>
          </div>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}
