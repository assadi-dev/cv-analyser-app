import { z } from "zod"
import type { CvChoice, RejectedCv } from "@/store/analyse.store"

/** The API's own minimum. */
const MIN_OFFER = 10

/** `rejected`: the CV the server could not read. Sending it again would give the same answer. */
export const analyseFormSchema = (rejected: RejectedCv | null) =>
  z.object({
    cv: z.custom<CvChoice | null>().superRefine((cv, ctx) => {
      if (!cv) ctx.addIssue({ code: "custom", message: "Choisissez ou importez un CV." })
      else if (cv === rejected?.cv) ctx.addIssue({ code: "custom", message: rejected.message })
    }),
    jobDescription: z
      .string()
      .trim()
      .min(1, "Collez la description du poste.")
      .min(MIN_OFFER, "Ce texte est trop court. Collez toute la description du poste."),
  })

export type AnalyseFormValues = z.infer<ReturnType<typeof analyseFormSchema>>
