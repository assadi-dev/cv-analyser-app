"use client"

import { useFormContext } from "react-hook-form"
import { Checkbox } from "@/components/ui/checkbox"
import { FormField } from "@/components/ui/form"
import type { LoginFormValues } from "../../_lib/auth.schema"

export function RememberMeField() {
  const { control } = useFormContext<LoginFormValues>()

  return (
    <FormField
      control={control}
      name="rememberMe"
      render={({ field: { value, onChange, ref, ...field } }) => (
        <label className="-my-1.5 flex min-h-11 cursor-pointer items-center gap-3 self-start font-semibold">
          <Checkbox ref={ref} checked={value} onCheckedChange={onChange} {...field} />
          Rester connecté
        </label>
      )}
    />
  )
}
