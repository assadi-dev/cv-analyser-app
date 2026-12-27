/** The Analyser page for this candidature: its analysis if it has one, else ready to run it. */
export const analysisHref = (candidatureId: string) => `/analyser?candidature_id=${candidatureId}` as const
