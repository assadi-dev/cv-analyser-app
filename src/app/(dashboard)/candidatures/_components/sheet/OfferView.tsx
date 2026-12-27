import { ExternalLink, Pencil } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { buttonVariants } from "@/components/ui/button-variants"
import { SheetSubView } from "./SheetSubView"

interface OfferViewProps {
  subtitle: string
  text: string
  url: string | null
  onBack: () => void
  onEdit: () => void
}

/** The text of the offer, as it was pasted. */
export function OfferView({ subtitle, text, url, onBack, onEdit }: OfferViewProps) {
  return (
    <SheetSubView title="L'offre" subtitle={subtitle} onBack={onBack}>
      <p className="rounded-[18px] bg-muted p-5 leading-relaxed text-pretty wrap-anywhere whitespace-pre-line">{text}</p>
      <div className="mt-auto flex flex-wrap gap-3">
        {url && /^https?:\/\//.test(url) && (
          <a href={url} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "outline" })}>
            <ExternalLink aria-hidden="true" />
            Ouvrir l&apos;annonce
          </a>
        )}
        <Button variant="outline" onClick={onEdit}>
          <Pencil aria-hidden="true" />
          Modifier
        </Button>
      </div>
    </SheetSubView>
  )
}
