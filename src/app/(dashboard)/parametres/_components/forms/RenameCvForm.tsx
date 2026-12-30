"use client"

import { useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/Button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { renameCvSchema, type RenameCvFormValues } from "../../_lib/rename-cv.schema"

interface RenameCvFormProps {
  name: string
  isPending: boolean
  onCancel: () => void
  onRename: (name: string) => void
}

/** In the list, in place of the CV. Escape gives up. */
export function RenameCvForm({ name, isPending, onCancel, onRename }: RenameCvFormProps) {
  const form = useForm<RenameCvFormValues>({ resolver: zodResolver(renameCvSchema), defaultValues: { name } })
  const { setFocus } = form
  useEffect(() => setFocus("name", { shouldSelect: true }), [setFocus])

  return (
    <Form {...form}>
      <form
        noValidate
        onSubmit={form.handleSubmit((values) => !isPending && onRename(values.name))}
        onKeyDown={(event) => event.key === "Escape" && !isPending && onCancel()}
        className="flex flex-wrap items-end gap-3"
      >
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem className="min-w-0 flex-1 basis-56">
              <FormLabel>Nom du CV</FormLabel>
              <FormControl>
                <Input autoComplete="off" {...field} />
              </FormControl>
              <FormMessage role="alert" />
            </FormItem>
          )}
        />
        <div className="flex gap-3 max-sm:w-full max-sm:*:flex-1">
          <Button variant="outline" onClick={onCancel} disabled={isPending}>Annuler</Button>
          <Button type="submit" loading={isPending}>Renommer</Button>
        </div>
      </form>
    </Form>
  )
}
