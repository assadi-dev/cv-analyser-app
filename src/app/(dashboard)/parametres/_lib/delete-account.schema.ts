import { z } from "zod"

export const CONFIRM_WORD = "SUPPRIMER"

/** Typed on a phone, the word can come with a space, or in lower case. */
export const deleteAccountSchema = z.object({
  word: z.string().refine((word) => word.trim().toUpperCase() === CONFIRM_WORD, `Écrivez ${CONFIRM_WORD}.`),
})

export type DeleteAccountFormValues = z.infer<typeof deleteAccountSchema>
