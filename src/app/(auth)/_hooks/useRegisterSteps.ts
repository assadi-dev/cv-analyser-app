import { useState, type FormEvent, type FormEventHandler } from "react"
import type { UseFormReturn } from "react-hook-form"
import { IDENTITY_FIELDS, type RegisterFormValues } from "../_lib/auth.schema"

/** The two steps of the registration: the first is checked before the second shows. */
export function useRegisterSteps(form: UseFormReturn<RegisterFormValues>, createAccount: FormEventHandler) {
  const [index, setIndex] = useState(0)
  // 0 until the user moves: the page does not take the focus when it opens.
  const [direction, setDirection] = useState(0)

  function goTo(next: number) {
    setDirection(next > index ? 1 : -1)
    setIndex(next)
  }

  async function goOn() {
    if (await form.trigger(IDENTITY_FIELDS, { shouldFocus: true })) goTo(1)
  }

  /** Enter and the main button do the same: go on, then create the account. */
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    if (index > 0) return createAccount(event)
    event.preventDefault()
    void goOn()
  }

  return { index, direction, goTo, onSubmit }
}
