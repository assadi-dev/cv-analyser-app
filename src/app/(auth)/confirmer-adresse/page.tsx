import type { Metadata } from "next"
import { Suspense } from "react"
import { ConfirmEmail } from "../_components/ConfirmEmail"

// The address holds the token of the link: it must not be passed on to another site.
export const metadata: Metadata = { title: "Confirmer votre adresse", referrer: "no-referrer" }

export default function ConfirmEmailPage() {
  // The token is read from the address, which only the browser has at this point.
  return (
    <Suspense>
      <ConfirmEmail />
    </Suspense>
  )
}
