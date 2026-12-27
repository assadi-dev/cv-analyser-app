"use client"

import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Trash2 } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Modal, ModalDescription } from "@/components/ui/Modal"
import { CONFIRM_WORD, deleteAccountSchema, type DeleteAccountFormValues } from "../../_lib/delete-account.schema"

const FORM_ID = "delete-account"

interface DeleteAccountModalProps {
  isOpen: boolean
  isPending: boolean
  onClose: () => void
  onConfirm: () => void
}

export function DeleteAccountModal({ isOpen, isPending, onClose, onConfirm }: DeleteAccountModalProps) {
  const form = useForm<DeleteAccountFormValues>({ resolver: zodResolver(deleteAccountSchema), defaultValues: { word: "" } })
  const word = useWatch({ control: form.control, name: "word" })

  function close() {
    form.reset()
    onClose()
  }

  return (
    <Modal
      open={isOpen}
      onClose={close}
      title="Supprimer votre compte ?"
      size="md"
      alert
      locked={isPending}
      icon={<Trash2 className="size-5 text-danger-text" />}
      footer={
        <>
          <Button variant="outline" className="ml-auto" onClick={close} disabled={isPending}>Annuler</Button>
          <Button
            type="submit"
            form={FORM_ID}
            variant="danger"
            disabled={!deleteAccountSchema.safeParse({ word }).success}
            loading={isPending}
          >
            {!isPending && <Trash2 aria-hidden="true" />}
            Supprimer
          </Button>
        </>
      }
    >
      <Form {...form}>
        <form id={FORM_ID} onSubmit={form.handleSubmit(() => !isPending && onConfirm())} noValidate className="flex flex-col gap-5 px-6 py-5">
          <ModalDescription className="text-base text-pretty">
            Profil, CV, analyses, conversations et candidatures : tout est effacé, sans retour possible.
          </ModalDescription>
          <FormField
            control={form.control}
            name="word"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Écrivez {CONFIRM_WORD} pour confirmer</FormLabel>
                <FormControl>
                  <Input autoComplete="off" autoCapitalize="characters" spellCheck={false} {...field} />
                </FormControl>
                <FormMessage role="alert" />
              </FormItem>
            )}
          />
        </form>
      </Form>
    </Modal>
  )
}
