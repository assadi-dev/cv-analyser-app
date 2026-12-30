import type { RegisterFormValues } from "../../_lib/auth.schema"
import { AuthTextField } from "../fields/AuthTextField"

export default function RegisterIdentityStep({ autoFocus }: { autoFocus: boolean }) {
  return (
    <>
      <div className="grid grid-cols-2 items-start gap-4">
        <AuthTextField<RegisterFormValues> name="firstName" label="Prénom" autoComplete="given-name" autoFocus={autoFocus} />
        <AuthTextField<RegisterFormValues> name="lastName" label="Nom" autoComplete="family-name" />
      </div>
      <AuthTextField<RegisterFormValues>
        name="professionalTitle"
        label="Métier (facultatif)"
        autoComplete="organization-title"
        placeholder="Développeur backend"
      />
    </>
  )
}
