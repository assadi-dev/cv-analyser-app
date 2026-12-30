import type { SelectOption } from "@/components/ui/select"
import type { CVSummary } from "@/types"

/** The user's CVs as choices of a Select, the default one marked. */
export function cvOptions(cvs: CVSummary[]): SelectOption[] {
  return cvs.map((cv) => ({
    value: cv.id,
    label: (
      <>
        {cv.name}
        {cv.is_default && <span className="ml-2 text-muted-foreground">par défaut</span>}
      </>
    ),
  }))
}
