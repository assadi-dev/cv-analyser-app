import { z } from "zod"

export const changeEmailSchema = z.object({
  email: z.string().trim().toLowerCase().email("Écrivez une adresse e-mail valide."),
  password: z.string().min(1, "Écrivez votre mot de passe."),
})

export type ChangeEmailFormValues = z.infer<typeof changeEmailSchema>
