/** Joins the first `max` models for a one-line preview — OpenRouter alone lists ~450. */
export function summarizeModels(models: string[], max = 8): string {
  const shown = models.slice(0, max).join(" · ")
  const hidden = models.length - max
  return hidden > 0 ? `${shown} · +${hidden} autres` : shown
}
