import type { Metadata } from "next"
import { AuthCard } from "../_components/AuthCard"
import { AuthLink } from "../_components/AuthLink"
import { RegisterForm } from "../_components/forms/RegisterForm"

export const metadata: Metadata = { title: "Créer un compte" }

export default function RegisterPage() {
  return (
    <AuthCard
      title="Créer un compte"
      description="Ajoutez ensuite votre CV et comparez-le à une offre."
      footer={<>Déjà un compte ? <AuthLink href="/login" className="zone-tactile relative">Se connecter</AuthLink></>}
    >
      <RegisterForm />
    </AuthCard>
  )
}
