"use client"

import { ArrowLeft } from "lucide-react"
import { useWatch } from "react-hook-form"
import { WarmBackground } from "@/components/layout/WarmBackground"
import { StepTransition } from "@/components/steps/StepTransition"
import { Button } from "@/components/ui/Button"
import { Form } from "@/components/ui/form"
import { useAuthParams } from "../../_hooks/useAuthParams"
import { useRegister } from "../../_hooks/useRegister"
import { useRegisterSteps } from "../../_hooks/useRegisterSteps"
import { googleErrorMessage } from "../../_lib/auth-errors"
import { registerSchema, type RegisterFormValues } from "../../_lib/auth.schema"
import AnimatedHeight from "@/components/motion/AnimatedHeight"
import { AuthAlert } from "../AuthAlert"
import { AuthLink } from "../AuthLink"
import { GoogleSignIn } from "../GoogleSignIn"
import RegisterAccountStep from "./RegisterAccountStep"
import RegisterIdentityStep from "./RegisterIdentityStep"

// The optional field does not count: it is right even when empty.
const FIELDS = (Object.entries(registerSchema.shape) as [keyof RegisterFormValues, { safeParse: (v: unknown) => { success: boolean } }][])
  .filter(([name]) => name !== "professionalTitle")

export function RegisterForm() {
  const { destination, googleError } = useAuthParams()
  const { form, onSubmit, refusal, alertRef, isPending } = useRegister()
  const steps = useRegisterSteps(form, onSubmit)
  const values = useWatch({ control: form.control })
  const filled = FIELDS.filter(([name, schema]) => schema.safeParse(values[name]).success).length

  return (
    <Form {...form}>
      <WarmBackground level={0.3 + (0.6 * filled) / FIELDS.length} />
      <GoogleSignIn destination={destination} disabled={isPending} />
      <form onSubmit={steps.onSubmit} noValidate className="flex flex-col gap-5">
        {refusal && steps.index > 0 ? (
          <AuthAlert ref={alertRef}>
            {refusal.existingAccount ? (
              <>
                Un compte existe déjà avec cette adresse.{" "}
                <AuthLink href="/login" className="zone-tactile relative inline-block text-inherit">Se connecter</AuthLink>
              </>
            ) : (
              refusal.message
            )}
          </AuthAlert>
        ) : (
          googleError && <AuthAlert>{googleErrorMessage(googleError)}</AuthAlert>
        )}
        <AnimatedHeight>
          <StepTransition stepKey={String(steps.index)} direction={steps.direction} className="p-0 sm:px-0">
            {steps.index === 0 ? (
              <RegisterIdentityStep autoFocus={steps.direction !== 0} />
            ) : (
              <RegisterAccountStep autoFocus />
            )}
          </StepTransition>
        </AnimatedHeight>
        <div className="flex gap-3">
          {steps.index > 0 && (
            <Button variant="outline" size="lg" className="w-14 px-0" onClick={() => steps.goTo(0)} disabled={isPending} aria-label="Retour">
              <ArrowLeft className="size-5" aria-hidden="true" />
            </Button>
          )}
          <Button type="submit" size="lg" className="flex-1" loading={isPending}>
            {steps.index === 0 ? "Suivant" : "Créer mon compte"}
          </Button>
        </div>
      </form>
    </Form>
  )
}
