import type { CandidatureDetail } from "@/types"
import type { CreateCandidaturePayload, UpdateCandidaturePayload } from "../_api/candidatures.api"
import type { CandidatureFormValues } from "./candidature.schema"

const orNull = <T extends string>(value: T | "") => (value.trim() ? (value.trim() as T) : null)

export function toCreatePayload(values: CandidatureFormValues): CreateCandidaturePayload {
  return {
    company_name: values.company_name.trim(),
    company_city: orNull(values.company_city),
    job_title: values.job_title.trim(),
    contract_type: orNull(values.contract_type),
    work_mode: orNull(values.work_mode),
    source_platform: orNull(values.source_platform),
    source_name: orNull(values.source_name),
    source_url: orNull(values.source_url),
    status: values.status,
    notes: orNull(values.notes),
    cv_id: orNull(values.cv_id),
    analyse_id: orNull(values.analyse_id),
    job_description: values.job_description.trim(),
    contacts: values.contacts,
  }
}

export function toFormValues(candidature: CandidatureDetail): CandidatureFormValues {
  return {
    job_description: candidature.job_description ?? "",
    source_url: candidature.source_url ?? "",
    cv_id: candidature.cv_id ?? "",
    company_name: candidature.company_name,
    company_city: candidature.company_city ?? "",
    job_title: candidature.job_title,
    status: candidature.status,
    contract_type: candidature.contract_type ?? "",
    work_mode: candidature.work_mode ?? "",
    source_platform: candidature.source_platform ?? "",
    source_name: candidature.source_name ?? "",
    contacts: candidature.contacts.map(({ name, contact_type, value }) => ({ name, contact_type, value })),
    notes: candidature.notes ?? "",
    analyse_id: "",
  }
}

/** Only what the user changed. Empty when nothing did. */
export function toUpdatePayload(original: CandidatureDetail, values: CandidatureFormValues): UpdateCandidaturePayload {
  const before = toCreatePayload(toFormValues(original))
  const { analyse_id: _never, job_description, ...after } = toCreatePayload(values)
  const changed = Object.entries({ ...after, job_description: orNull(job_description) }).filter(([field, value]) => {
    const old = before[field as keyof CreateCandidaturePayload]
    return JSON.stringify(value) !== JSON.stringify(old === "" ? null : old)
  })
  return Object.fromEntries(changed)
}
