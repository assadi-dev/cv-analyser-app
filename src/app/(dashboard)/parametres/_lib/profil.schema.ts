import { z } from "zod"
import type { User } from "@/types"

export const profilSchema = z.object({
  first_name: z.string().trim().min(1, "Indiquez votre prénom.").max(100, "100 caractères au maximum."),
  last_name: z.string().trim().min(1, "Indiquez votre nom.").max(100, "100 caractères au maximum."),
  professional_title: z.string().trim().max(200, "200 caractères au maximum."),
})

export type ProfilFormValues = z.infer<typeof profilSchema>

export const toProfilValues = (user: Pick<User, "first_name" | "last_name" | "professional_title">): ProfilFormValues => ({
  first_name: user.first_name ?? "",
  last_name: user.last_name ?? "",
  professional_title: user.professional_title ?? "",
})
