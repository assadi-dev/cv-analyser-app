import type { Metadata } from "next"
import { ForgotPasswordForm } from "../_components/forms/ForgotPasswordForm"

export const metadata: Metadata = { title: "Mot de passe oublié" }

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />
}
