"use client"

import type { FormEventHandler } from "react"
import type { UseFormReturn } from "react-hook-form"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import type { TitleFormValues } from "../../_lib/title.schema"

interface TitleFormProps {
  id: string
  form: UseFormReturn<TitleFormValues>
  onSubmit: FormEventHandler
}

export function TitleForm({ id, form, onSubmit }: TitleFormProps) {
  return (
    <Form {...form}>
      <form id={id} onSubmit={onSubmit} noValidate>
        <FormField
          control={form.control}
          name="professional_title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Titre professionnel</FormLabel>
              <FormControl>
                <Input autoComplete="organization-title" placeholder="Développeur backend" {...field} />
              </FormControl>
              <FormMessage role="alert" />
            </FormItem>
          )}
        />
      </form>
    </Form>
  )
}
