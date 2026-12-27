const MAX_MB = 5

/** Why a file cannot be imported as a CV, or null. */
export function checkCvFile(file: File): string | null {
  if (file.type !== "application/pdf" && !/\.pdf$/i.test(file.name)) return "Ce fichier n'est pas un PDF."
  if (file.size > MAX_MB * 1024 * 1024) return `Ce fichier dépasse ${MAX_MB} Mo.`
  return null
}
