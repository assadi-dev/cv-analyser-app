/** French plural: only from 2 on. "0 offre", "1 offre", "2 offres". */
export const plural = (count: number, one: string, many = `${one}s`) => (Math.abs(count) >= 2 ? many : one)

/** "3 offres" */
export const counted = (count: number, one: string, many?: string) => `${count} ${plural(count, one, many)}`
