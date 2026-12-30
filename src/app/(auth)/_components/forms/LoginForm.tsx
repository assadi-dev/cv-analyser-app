"use client"

import { useWatch } from "react-hook-form"
import { WarmBackground } from "@/components/layout/WarmBackground"
import { Button } from "@/components/ui/Button"
import { Form } from "@/components/ui/form"
import { useAuthParams } from "../../_hooks/useAuthParams"
import { useLogin } from "../../_hooks/useLogin"
import { googleErrorMessage } from "../../_lib/auth-errors"
import { loginSchema, type LoginFormValues } from "../../_lib/auth.schema"
import { AuthAlert } from "../AuthAlert"
import { AuthLink } from "../AuthLink"
import { GoogleSignIn } from "../GoogleSignIn"
import { SessionNotice } from "../SessionNotice"
import { AuthTextField } from "../fields/AuthTextField"
import { PasswordField } from "../fields/PasswordField"
import { RememberMeField } from "../fields/RememberMeField"

export function LoginForm() {
  const { destination, reason, googleError } = useAuthParams()
  const { form, onSubmit, refusal, alertRef, isPending } = useLogin(destination)
  const [email, password] = useWatch({ control: form.control, name: ["email", "password"] })
  const filled = [loginSchema.shape.email.safeParse(email).success, password !== ""].filter(Boolean).length

  return (
    <Form {...form}>
      <WarmBackground level={0.3 + 0.3 * filled} />
      <GoogleSignIn destination={destination} disabled={isPending} />
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
        {refusal ? (
          <AuthAlert ref={alertRef}>{refusal}</AuthAlert>
        ) : googleError ? (
          <AuthAlert>{googleErrorMessage(googleError)}</AuthAlert>
        ) : (
          reason && <SessionNotice reason={reason} />
        )}
        <AuthTextField<LoginFormValues> name="email" label="Adresse e-mail" type="email" inputMode="email" autoComplete="email" />
        <PasswordField />
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <RememberMeField />
          <AuthLink href="/mot-de-passe-oublie" className="zone-tactile relative">Mot de passe oublié ?</AuthLink>
        </div>
        <Button type="submit" size="lg" className="w-full" loading={isPending}>
          Se connecter
        </Button>
      </form>
    </Form>
  )
}
