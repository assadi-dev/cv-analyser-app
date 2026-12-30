"use client"

import { useWatch } from "react-hook-form"
import { WarmBackground } from "@/components/layout/WarmBackground"
import { Button } from "@/components/ui/Button"
import { Form } from "@/components/ui/form"
import { useAuthParams } from "../../_hooks/useAuthParams"
import { useRegister } from "../../_hooks/useRegister"
import { googleErrorMessage } from "../../_lib/auth-errors"
import { registerSchema, type RegisterFormValues } from "../../_lib/auth.schema"
import { AuthAlert } from "../AuthAlert"
import { AuthLink } from "../AuthLink"
import { GoogleSignIn } from "../GoogleSignIn"
import { AuthTextField } from "../fields/AuthTextField"
import { PasswordField } from "../fields/PasswordField"
import { TermsField } from "../fields/TermsField"

const FIELDS = Object.entries(registerSchema.shape) as [keyof RegisterFormValues, { safeParse: (v: unknown) => { success: boolean } }][]

export function RegisterForm() {
  const { destination, googleError } = useAuthParams()
  const { form, onSubmit, refusal, alertRef, isPending } = useRegister()
  const values = useWatch({ control: form.control })
  const filled = FIELDS.filter(([name, schema]) => schema.safeParse(values[name]).success).length

  return (
    <Form {...form}>
      <WarmBackground level={0.3 + (0.6 * filled) / FIELDS.length} />
      <GoogleSignIn destination={destination} disabled={isPending} />
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
        {refusal ? (
          <AuthAlert ref={alertRef}>
            {refusal.existingAccount ? (
              <>
                Un compte existe déjà avec cette adresse.{" "}
                <AuthLink href="/login" className="zone-tactile relative inline-block text-inherit">Se connecter</AuthLink>
              </>
            ) : (
              refusal.message
            )}
          </AuthAlert>
        ) : (
          googleError && <AuthAlert>{googleErrorMessage(googleError)}</AuthAlert>
        )}
        <div className="grid grid-cols-2 items-start gap-4">
          <AuthTextField<RegisterFormValues> name="firstName" label="Prénom" autoComplete="given-name" />
          <AuthTextField<RegisterFormValues> name="lastName" label="Nom" autoComplete="family-name" />
        </div>
        <AuthTextField<RegisterFormValues> name="email" label="Adresse e-mail" type="email" inputMode="email" autoComplete="email" />
        <PasswordField isNew />
        <TermsField />
        <Button type="submit" size="lg" className="w-full" loading={isPending}>
          Créer mon compte
        </Button>
      </form>
    </Form>
  )
}
