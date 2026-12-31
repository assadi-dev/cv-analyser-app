/** The Analyser page for this candidature: its analysis if it has one, else ready to run it. */
export const analysisHref = (candidatureId: string) => `/analyser?candidature_id=${candidatureId}` as const

/** The page of the offer. Null when there is none, or when it is not a web address. */
export function offerHref(url: string | null) {
  const address = url?.trim()
  if (!address || !/^https?:\/\//i.test(address) || !URL.canParse(address)) return null
  return address
}
