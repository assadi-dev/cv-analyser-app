"use client"

import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { PasswordField } from "@/app/(auth)/_components/fields/PasswordField"
import { Button } from "@/components/ui/Button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { ChangeEmailError, useChangeEmail } from "../../_hooks/useChangeEmail"
import { changeEmailSchema, type ChangeEmailFormValues } from "../../_lib/change-email.schema"
import { describeChangeEmailError } from "../../_lib/change-email-errors"

/** The password is asked once the address differs. Without a password, the field is greyed out. */
export function ChangeEmailForm({ email, canChange }: { email: string; canChange: boolean }) {
  const form = useForm<ChangeEmailFormValues>({
    resolver: zodResolver(changeEmailSchema),
    defaultValues: { email, password: "" },
  })
  const typed = useWatch({ control: form.control, name: "email" })
  const { mutate, isPending } = useChangeEmail()
  const isEdited = canChange && typed.trim().toLowerCase() !== email

  function save(values: ChangeEmailFormValues) {
    if (isPending) return
    form.clearErrors("root")
    mutate(values, {
      onSuccess: (saved) => form.reset({ email: saved, password: "" }),
      onError: (error) => {
        const { field, message } = describeChangeEmailError(
          error instanceof ChangeEmailError ? error.code : undefined,
        )
        form.setError(field ?? "root", { message }, { shouldFocus: true })
      },
    })
  }

  return (
    <Form {...form}>
      <form noValidate onSubmit={form.handleSubmit(save)} className="flex flex-col gap-4">
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Adresse e-mail</FormLabel>
              <FormControl>
                <Input type="email" autoComplete="email" disabled={!canChange} {...field} />
              </FormControl>
              <FormMessage role="alert" />
            </FormItem>
          )}
        />
        {isEdited && (
          <>
            <PasswordField />
            {form.formState.errors.root && (
              <p role="alert" className="text-sm text-danger-text">{form.formState.errors.root.message}</p>
            )}
            <div className="flex gap-3 max-sm:*:flex-1">
              <Button variant="outline" disabled={isPending} onClick={() => form.reset()}>Annuler</Button>
              <Button type="submit" loading={isPending}>Changer l&apos;adresse</Button>
            </div>
          </>
        )}
      </form>
    </Form>
  )
}
