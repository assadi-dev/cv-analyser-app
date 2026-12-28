import { z } from "zod"

/** Only the fields in the body change. */
export const profileBodySchema = z.object({
  first_name: z.string().trim().min(1).max(100),
  last_name: z.string().trim().min(1).max(100),
  /** Null clears it. */
  professional_title: z.string().trim().max(200).nullable(),
}).partial()
