import { z } from "zod"
import type { JobBoard, JobBoardInput } from "@/api/job-boards.api"

export const jobBoardSchema = z.object({
  name: z.string().trim().min(1, "Indiquez un nom.").max(100, "100 caractères au maximum."),
  description: z.string().trim().max(500, "500 caractères au maximum."),
  logo: z
    .string()
    .trim()
    .max(2048, "Ce lien est trop long.")
    .refine((url) => !url || /^https?:\/\/\S+$/.test(url), "Commencez le lien par https://"),
})

export type JobBoardValues = z.infer<typeof jobBoardSchema>

export const toJobBoardValues = (board: JobBoard | null): JobBoardValues => ({
  name: board?.name ?? "",
  description: board?.description ?? "",
  logo: board?.logo ?? "",
})

export const toJobBoardInput = ({ name, description, logo }: JobBoardValues): JobBoardInput => ({
  name,
  description: description || null,
  logo: logo || null,
})
