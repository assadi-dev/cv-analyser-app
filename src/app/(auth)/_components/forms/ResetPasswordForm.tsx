"use client"

import Link from "next/link"
import { WarmBackground } from "@/components/layout/WarmBackground"
import { Button } from "@/components/ui/Button"
import { buttonVariants } from "@/components/ui/button-variants"
import { Form } from "@/components/ui/form"
import { cn } from "@/lib/utils"
import { useResetPassword } from "../../_hooks/useResetPassword"
import { AuthAlert } from "../AuthAlert"
import { AuthCard } from "../AuthCard"
import { AuthLink } from "../AuthLink"
import { OutcomeCard } from "../OutcomeCard"
import { PasswordField } from "../fields/PasswordField"

const BACK = <AuthLink href="/login" className="zone-tactile relative">Revenir à la connexion</AuthLink>

export function ResetPasswordForm() {
  const { form, onSubmit, refusal, alertRef, step, isPending } = useResetPassword()

  if (step === "dead") {
    return (
      <OutcomeCard
        key="dead"
        title="Ce lien ne marche plus"
        description="Un lien est valable 1 heure et ne sert qu'une fois. Seul le dernier reçu fonctionne."
        footer={BACK}
      >
        <Link href="/mot-de-passe-oublie" className={cn(buttonVariants({ size: "lg" }), "w-full")}>
          Demander un nouveau lien
        </Link>
      </OutcomeCard>
    )
  }

  if (step === "done") {
    return (
      <OutcomeCard
        key="done"
        title="Mot de passe modifié"
        description="Tous vos appareils vont être déconnectés. Connectez-vous avec votre nouveau mot de passe."
        footer="Un e-mail vous confirme ce changement."
      >
        <WarmBackground level={0.9} />
        <Link href="/login" className={cn(buttonVariants({ size: "lg" }), "w-full")}>
          Se connecter
        </Link>
      </OutcomeCard>
    )
  }

  return (
    <AuthCard
      title="Nouveau mot de passe"
      description="Tous vos appareils seront déconnectés après le changement."
      footer={BACK}
    >
      <Form {...form}>
        <WarmBackground level={0.5} />
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
          {refusal && <AuthAlert ref={alertRef}>{refusal}</AuthAlert>}
          <PasswordField isNew />
          <Button type="submit" size="lg" className="w-full" loading={isPending}>
            Changer le mot de passe
          </Button>
        </form>
      </Form>
    </AuthCard>
  )
}
