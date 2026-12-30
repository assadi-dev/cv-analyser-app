import type { Metadata } from "next"
import { AuthCard } from "../_components/AuthCard"
import { AuthLink } from "../_components/AuthLink"
import { LoginForm } from "../_components/forms/LoginForm"

export const metadata: Metadata = { title: "Connexion" }

export default function LoginPage() {
  return (
    <AuthCard
      title="Connexion"
      description="Retrouvez vos analyses et vos candidatures."
      footer={<>Pas encore de compte ? <AuthLink href="/register" className="zone-tactile relative">Créer un compte</AuthLink></>}
    >
      <LoginForm />
    </AuthCard>
  )
}
