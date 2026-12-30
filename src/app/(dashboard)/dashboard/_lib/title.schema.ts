import { z } from "zod"

export const titleSchema = z.object({
  professional_title: z.string().trim().min(1, "Indiquez votre métier, ou passez cette étape.").max(200, "200 caractères au maximum."),
})

export type TitleFormValues = z.infer<typeof titleSchema>
