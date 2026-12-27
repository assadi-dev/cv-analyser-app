/** Validation of the login and registration forms. */

import { z } from "zod"
import { isValidPassword } from "./password-rules"

const email = z.string().trim().email("Indiquez une adresse e-mail valide.")

const name = (required: string) =>
  z.string().trim().min(1, required).max(50, "50 caractères au maximum.")

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Indiquez votre mot de passe."),
  rememberMe: z.boolean(),
})

export type LoginFormValues = z.infer<typeof loginSchema>

export const registerSchema = z.object({
  firstName: name("Indiquez votre prénom."),
  lastName: name("Indiquez votre nom."),
  email,
  password: z
    .string()
    .max(128, "128 caractères au maximum.")
    .refine(isValidPassword, "Complétez le mot de passe."),
  acceptTerms: z.boolean().refine((accepted) => accepted, "Acceptez les conditions pour créer votre compte."),
})

export type RegisterFormValues = z.infer<typeof registerSchema>
