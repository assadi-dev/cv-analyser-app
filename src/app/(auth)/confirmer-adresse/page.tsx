import type { Metadata } from "next"
import { ConfirmEmail } from "../_components/ConfirmEmail"

// The address holds the token of the link: it must not be passed on to another site.
export const metadata: Metadata = { title: "Confirmer votre adresse", referrer: "no-referrer" }

export default function ConfirmEmailPage() {
  return <ConfirmEmail />
}
