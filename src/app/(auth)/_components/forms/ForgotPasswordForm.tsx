"use client"

import { WarmBackground } from "@/components/layout/WarmBackground"
import { Button } from "@/components/ui/Button"
import { Form } from "@/components/ui/form"
import { useForgotPassword } from "../../_hooks/useForgotPassword"
import type { ForgotPasswordFormValues } from "../../_lib/auth.schema"
import { AuthAlert } from "../AuthAlert"
import { AuthCard } from "../AuthCard"
import { AuthLink } from "../AuthLink"
import { OutcomeCard } from "../OutcomeCard"
import { AuthTextField } from "../fields/AuthTextField"

const BACK = <AuthLink href="/login" className="zone-tactile relative">Revenir à la connexion</AuthLink>

export function ForgotPasswordForm() {
  const { form, onSubmit, refusal, alertRef, sentTo, startAgain } = useForgotPassword()

  if (sentTo) {
    return (
      <OutcomeCard
        title="Regardez vos e-mails"
        description={
          <>
            Si un compte existe pour <strong className="break-words text-foreground">{sentTo}</strong>, vous allez
            recevoir un lien valable 1 heure.
          </>
        }
        footer={BACK}
      >
        <WarmBackground level={0.6} />
        <div className="flex flex-col gap-3">
          <p>
            <strong>Rien reçu ?</strong> Regardez dans les indésirables, ou vérifiez l&apos;adresse.
          </p>
          <p>
            <strong>Vous vous connectez avec Google ?</strong> Votre compte n&apos;a pas de mot de passe : revenez à la
            connexion et choisissez Google.
          </p>
        </div>
        <Button variant="outline" size="lg" className="w-full" onClick={startAgain}>
          Changer d&apos;adresse
        </Button>
      </OutcomeCard>
    )
  }

  return (
    <AuthCard
      title="Mot de passe oublié"
      description="Indiquez l'adresse de votre compte. Vous recevrez un lien pour choisir un nouveau mot de passe."
      footer={BACK}
    >
      <Form {...form}>
        <WarmBackground level={0.3} />
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
          {refusal && <AuthAlert ref={alertRef}>{refusal}</AuthAlert>}
          <AuthTextField<ForgotPasswordFormValues> name="email" label="Adresse e-mail" type="email" inputMode="email" autoComplete="email" />
          <Button type="submit" size="lg" className="w-full" loading={form.formState.isSubmitting}>
            Recevoir le lien
          </Button>
        </form>
      </Form>
    </AuthCard>
  )
}
