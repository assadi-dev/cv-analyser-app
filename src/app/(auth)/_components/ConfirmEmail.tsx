"use client"

import Link from "next/link"
import { WarmBackground } from "@/components/layout/WarmBackground"
import { Button } from "@/components/ui/Button"
import { buttonVariants } from "@/components/ui/button-variants"
import { APP_NAME } from "@/lib/app-name"
import { HOME_PATH } from "@/lib/login-url"
import { cn } from "@/lib/utils"
import { useConfirmEmail } from "../_hooks/useConfirmEmail"
import { AuthAlert } from "./AuthAlert"
import { AuthCard } from "./AuthCard"
import { OutcomeCard } from "./OutcomeCard"

/** Leads to the login page for a visitor. */
const OPEN_APP = (
  <Link href={HOME_PATH} className={cn(buttonVariants({ size: "lg" }), "w-full")}>
    Ouvrir {APP_NAME}
  </Link>
)

/** A button, not a confirmation on arrival: some mailboxes open the links by themselves. */
export function ConfirmEmail() {
  const { confirm, refusal, alertRef, step, isPending } = useConfirmEmail()

  if (step === "dead") {
    return (
      <OutcomeCard
        key="dead"
        title="Ce lien ne marche plus"
        description="Un lien est valable 24 heures et ne sert qu'une fois. Seul le dernier reçu fonctionne."
        footer="Si votre adresse n'est pas encore confirmée, vous pourrez y demander un nouveau lien."
      >
        {OPEN_APP}
      </OutcomeCard>
    )
  }

  if (step === "done") {
    return (
      <OutcomeCard
        key="done"
        title="Adresse confirmée"
        description="Merci. Votre compte est complet."
        footer="Un e-mail vous indique par où commencer."
      >
        <WarmBackground level={0.9} />
        {OPEN_APP}
      </OutcomeCard>
    )
  }

  return (
    <AuthCard
      title="Confirmez votre adresse"
      description={`Vous avez créé un compte ${APP_NAME} avec cette adresse e-mail. Confirmez qu'elle est bien la vôtre.`}
      footer="Ce n'est pas vous ? Fermez cette page, sans confirmer."
    >
      <WarmBackground level={0.5} />
      {refusal && <AuthAlert ref={alertRef}>{refusal}</AuthAlert>}
      <Button size="lg" className="w-full" loading={isPending} onClick={() => void confirm()}>
        Confirmer mon adresse
      </Button>
    </AuthCard>
  )
}
