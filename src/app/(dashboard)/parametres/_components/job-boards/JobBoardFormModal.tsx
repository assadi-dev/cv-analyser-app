"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import type { JobBoard } from "@/api/job-boards.api"
import { Button } from "@/components/ui/Button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Modal } from "@/components/ui/Modal"
import { Textarea } from "@/components/ui/textarea"
import { isNameTaken, useSaveJobBoard } from "../../_hooks/useSaveJobBoard"
import { jobBoardSchema, toJobBoardInput, toJobBoardValues, type JobBoardValues } from "../../_lib/job-board.schema"

/** Adds a job board (`board` null) or changes one. */
export function JobBoardFormModal({ board, onClose }: { board: JobBoard | null; onClose: () => void }) {
  const form = useForm<JobBoardValues>({ resolver: zodResolver(jobBoardSchema), defaultValues: toJobBoardValues(board) })
  const { mutate, isPending } = useSaveJobBoard(board)

  const submit = form.handleSubmit((values) => {
    if (isPending) return
    mutate(toJobBoardInput(values), {
      onSuccess: onClose,
      onError: (error) => {
        if (isNameTaken(error)) form.setError("name", { message: "Vous avez déjà un job board à ce nom." }, { shouldFocus: true })
      },
    })
  })

  return (
    <Modal
      open
      onClose={onClose}
      title={board ? "Modifier le job board" : "Ajouter un job board"}
      size="md"
      locked={isPending}
      footer={
        <>
          <Button variant="outline" className="ml-auto" onClick={onClose} disabled={isPending}>Annuler</Button>
          <Button type="submit" form="job-board-form" loading={isPending}>{board ? "Enregistrer" : "Ajouter"}</Button>
        </>
      }
    >
      <Form {...form}>
        <form id="job-board-form" onSubmit={submit} noValidate className="flex flex-col gap-5 px-6 py-5">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nom</FormLabel>
                <FormControl><Input {...field} maxLength={100} /></FormControl>
                <FormMessage role="alert" />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Description (facultatif)</FormLabel>
                <FormControl><Textarea {...field} maxLength={500} /></FormControl>
                <FormMessage role="alert" />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="logo"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Adresse du logo (facultatif)</FormLabel>
                <FormControl><Input {...field} type="url" placeholder="https://…" /></FormControl>
                <FormMessage role="alert" />
              </FormItem>
            )}
          />
        </form>
      </Form>
    </Modal>
  )
}
