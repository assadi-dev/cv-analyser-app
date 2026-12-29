import type { Metadata } from "next"
import { ResetPasswordForm } from "../_components/forms/ResetPasswordForm"

// The address holds the token of the link: it must not be passed on to another site.
export const metadata: Metadata = { title: "Nouveau mot de passe", referrer: "no-referrer" }

export default function ResetPasswordPage() {
  return <ResetPasswordForm />
}
