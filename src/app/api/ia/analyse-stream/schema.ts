import { z } from "zod";

export const analyseStreamSchema = z.object({
    job_description: z.string().min(1, "Job description is required"),
    // One of the user's stored CVs: a new one is stored before the analysis.
    cv_id: z.string().uuid(),
    // Present when the analysis is launched from a candidature: the API then
    // records it on that candidature. Absent for a standalone analysis.
    candidature_id: z.string().uuid().optional(),
    // The id the analysis takes, chosen by the page to stop it.
    analyse_id: z.string().uuid().optional(),
})


export const analyseStreamDecoder = {
    temporary_analyse_input: (inputs: FormData) => analyseStreamSchema.safeParse({
        job_description: inputs.get("job_description"),
        cv_id: inputs.get("cv_id") ?? undefined,
        candidature_id: inputs.get("candidature_id") ?? undefined,
        analyse_id: inputs.get("analyse_id") ?? undefined,
    }),

}