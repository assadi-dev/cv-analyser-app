import type { Metadata } from "next"
import { Suspense } from "react"
import { ResetPasswordForm } from "../_components/forms/ResetPasswordForm"

// The address holds the token of the link: it must not be passed on to another site.
export const metadata: Metadata = { title: "Nouveau mot de passe", referrer: "no-referrer" }

export default function ResetPasswordPage() {
  // The token is read from the address, which only the browser has at this point.
  return (
    <Suspense>
      <ResetPasswordForm />
    </Suspense>
  )
}
