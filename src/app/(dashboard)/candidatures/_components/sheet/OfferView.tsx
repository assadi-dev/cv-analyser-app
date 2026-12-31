import { ExternalLink, Pencil } from "lucide-react"
import { OfferText } from "@/components/offer/OfferText"
import { Button } from "@/components/ui/Button"
import { buttonVariants } from "@/components/ui/button-variants"
import { offerLink } from "../../_lib/links"
import { SheetSubView } from "./SheetSubView"

interface OfferViewProps {
  subtitle: string
  text: string
  url: string | null
  onBack: () => void
  onEdit: () => void
}

export function OfferView({ subtitle, text, url, onBack, onEdit }: OfferViewProps) {
  const link = offerLink(url)
  return (
    <SheetSubView title="L'offre" subtitle={subtitle} onBack={onBack}>
      <OfferText text={text} className="rounded-[18px] bg-muted p-5" />
      <div className="mt-auto flex flex-wrap gap-3">
        {link && (
          <a href={link.href} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "outline" })}>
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
