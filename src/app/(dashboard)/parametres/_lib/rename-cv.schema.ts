import { z } from "zod"

export const renameCvSchema = z.object({
  name: z.string().trim().min(1, "Donnez un nom à ce CV.").max(255, "255 caractères au maximum."),
})

export type RenameCvFormValues = z.infer<typeof renameCvSchema>
