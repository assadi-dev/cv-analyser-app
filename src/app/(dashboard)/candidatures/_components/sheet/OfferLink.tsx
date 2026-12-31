import { ExternalLink, Plus } from "lucide-react"
import { cn } from "@/lib/utils"
import { offerLink } from "../../_lib/links"

interface OfferLinkProps {
  url: string | null
  onAdd: () => void
  /** What to add it with is not loaded. */
  disabled?: boolean
}

/** Inline, so that the words stay level with the label of the row. */
const ICON = "inline size-4 align-[-2px]"
const LOOK = "zone-tactile relative rounded-sm text-accent-foreground underline underline-offset-4"

/** Where the offer was published, or the way to say it. */
export default function OfferLink({ url, onAdd, disabled }: OfferLinkProps) {
  const link = offerLink(url)
  if (!link) {
    return (
      <button type="button" onClick={onAdd} disabled={disabled} className={cn(LOOK, "cursor-pointer disabled:pointer-events-none disabled:opacity-50")}>
        <Plus className={cn(ICON, "mr-1.5")} aria-hidden="true" />
        Ajouter le lien
      </button>
    )
  }
  return (
    <a href={link.href} target="_blank" rel="noopener noreferrer" aria-label={`Ouvrir l'annonce sur ${link.site}, nouvel onglet`} className={LOOK}>
      {link.site}
      <ExternalLink className={cn(ICON, "ml-1.5")} aria-hidden="true" />
    </a>
  )
}
