import type { RegisterFormValues } from "../../_lib/auth.schema"
import { AuthTextField } from "../fields/AuthTextField"
import { PasswordField } from "../fields/PasswordField"
import { TermsField } from "../fields/TermsField"

export default function RegisterAccountStep({ autoFocus }: { autoFocus: boolean }) {
  return (
    <>
      <AuthTextField<RegisterFormValues>
        name="email"
        label="Adresse e-mail"
        type="email"
        inputMode="email"
        autoComplete="email"
        autoFocus={autoFocus}
      />
      <PasswordField isNew />
      <TermsField />
    </>
  )
}
