/** The Analyser page for this candidature: its analysis if it has one, else ready to run it. */
export const analysisHref = (candidatureId: string) => `/analyser?candidature_id=${candidatureId}` as const

/** The page of the offer and the name of its site. Null when there is none, or when it is not a web address. */
export function offerLink(url: string | null) {
  const address = url?.trim()
  if (!address || !/^https?:\/\//i.test(address) || !URL.canParse(address)) return null
  return { href: address, site: new URL(address).hostname.replace(/^www\./, "") }
}
