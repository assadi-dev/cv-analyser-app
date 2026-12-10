/**
 * The draft with what was dictated after it. `base` is what the field held when
 * the dictation began, so each transcript replaces the previous one instead of
 * piling up on it.
 */
export function appendDictation(base: string, transcript: string): string {
  if (transcript === "") return base
  if (base.trim() === "") return transcript
  return /\s$/.test(base) ? `${base}${transcript}` : `${base} ${transcript}`
}
