"use client"

import { useState } from "react"
import { Eye, EyeOff } from "lucide-react"
import { useFormContext } from "react-hook-form"
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { PasswordRules } from "./PasswordRules"

interface PasswordFieldProps {
  /** A new password shows the rules it must follow, ticked as it is typed. */
  isNew?: boolean
}

export function PasswordField({ isNew = false }: PasswordFieldProps) {
  const { control } = useFormContext<{ password: string }>()
  const [isVisible, setIsVisible] = useState(false)
  const Icon = isVisible ? EyeOff : Eye

  return (
    <FormField
      control={control}
      name="password"
      render={({ field, fieldState }) => (
        <FormItem>
          <FormLabel>Mot de passe</FormLabel>
          <InputGroup>
            <FormControl>
              <InputGroupInput
                type={isVisible ? "text" : "password"}
                autoComplete={isNew ? "new-password" : "current-password"}
                {...field}
              />
            </FormControl>
            <InputGroupAddon align="inline-end" className="pr-2.5">
              <button
                type="button"
                onClick={() => setIsVisible((visible) => !visible)}
                aria-label={isVisible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                className="zone-tactile relative flex size-9 cursor-pointer items-center justify-center rounded-[11px] text-muted-foreground transition-colors hover:bg-muted hover:text-accent-foreground"
              >
                <Icon className="size-5" aria-hidden="true" />
              </button>
            </InputGroupAddon>
          </InputGroup>
          {isNew && <PasswordRules password={field.value} hasError={fieldState.invalid} />}
          <FormMessage />
        </FormItem>
      )}
    />
  )
}
