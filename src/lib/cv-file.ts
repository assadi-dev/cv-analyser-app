/** The API applies the same limit (its MAX_CV_SIZE_MB): change both together. */
export const MAX_CV_SIZE_MB = 5
export const CV_TOO_LARGE = `Ce fichier dépasse ${MAX_CV_SIZE_MB} Mo.`

/** Why a file cannot be imported as a CV, or null. */
export function checkCvFile(file: File): string | null {
  if (file.type !== "application/pdf" && !/\.pdf$/i.test(file.name)) return "Ce fichier n'est pas un PDF."
  if (file.size > MAX_CV_SIZE_MB * 1024 * 1024) return CV_TOO_LARGE
  return null
}
