import { z } from "zod"

const text = z.string().default("")

export const contactSchema = z.object({
  name: z.string().trim().min(1),
  contact_type: z.enum(["email", "phone"]),
  value: z.string().trim().min(1),
})

/** Every field is a text: "" stands for "À préciser" or "aucun", which the API gets as null. */
export const candidatureSchema = z.object({
  job_description: text,
  source_url: text.refine((url) => !url.trim() || /^https?:\/\/\S+$/.test(url.trim()), "Commencez le lien par https://"),
  cv_id: text,
  company_name: z.string().trim().min(1, "Indiquez l'entreprise."),
  company_city: text,
  job_title: z.string().trim().min(1, "Indiquez l'intitulé du poste."),
  status: z.enum(["to_send", "sent", "interview", "rejected", "accepted"]),
  contract_type: z.enum(["", "CDI", "CDD", "Freelance", "Stage", "Alternance"]),
  work_mode: z.enum(["", "remote", "hybrid", "on-site"]),
  source_platform: text,
  source_name: text,
  contacts: z.array(contactSchema),
  notes: text,
  /** The analysis the candidature is created from. No field shows it. */
  analyse_id: text,
})

/** The text of the offer is what gets analysed: required to add, not to edit an older candidature. */
export const candidatureCreateSchema = candidatureSchema.extend({
  job_description: z.string().trim().min(1, "Collez la fiche de poste."),
})

export type CandidatureFormValues = z.infer<typeof candidatureSchema>

/** Nothing is assumed: a contract or a platform chosen in advance would end up in the statistics. */
export const CANDIDATURE_FORM_DEFAULTS: CandidatureFormValues = {
  job_description: "",
  source_url: "",
  cv_id: "",
  company_name: "",
  company_city: "",
  job_title: "",
  status: "to_send",
  contract_type: "",
  work_mode: "",
  source_platform: "",
  source_name: "",
  contacts: [],
  notes: "",
  analyse_id: "",
}
