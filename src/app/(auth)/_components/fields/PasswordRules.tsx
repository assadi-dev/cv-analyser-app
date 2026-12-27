"use client"

import { Check } from "lucide-react"
import { useFormField } from "@/components/ui/form"
import { cn } from "@/lib/utils"
import { PASSWORD_RULES } from "../../_lib/password-rules"

interface PasswordRulesProps {
  password: string
  /** The form was sent: the rules still missing turn red. */
  hasError: boolean
}

export function PasswordRules({ password, hasError }: PasswordRulesProps) {
  // The id the field already points to: the rules are read out with it.
  const { formDescriptionId } = useFormField()

  // No aria-label on the list: it would be read out instead of the rules.
  return (
    <div id={formDescriptionId}>
      <span className="sr-only">Le mot de passe doit contenir : </span>
      <ul className="flex flex-wrap gap-x-4 gap-y-2 pt-1">
        {PASSWORD_RULES.map(({ label, isMet }) => {
          const met = isMet(password)
          const missing = hasError && !met
          return (
            <li
              key={label}
              data-met={met}
              className={cn(
                "flex items-center gap-2 text-sm font-semibold text-muted-foreground",
                met && "text-foreground",
                missing && "text-danger-text",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-5 items-center justify-center rounded-full border-2 border-dashed border-ring/60 text-transparent transition-colors",
                  met && "border-solid border-primary bg-primary text-primary-foreground",
                  missing && "border-danger-text",
                )}
              >
                <Check className="size-3" strokeWidth={3.5} />
              </span>
              {label}
              <span className="sr-only">{met ? ", respecté" : ", manquant"}</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
