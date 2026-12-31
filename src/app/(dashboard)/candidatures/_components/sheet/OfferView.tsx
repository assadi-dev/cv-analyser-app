import { ExternalLink, Pencil } from "lucide-react"
import { OfferText } from "@/components/offer/OfferText"
import { Button } from "@/components/ui/Button"
import { buttonVariants } from "@/components/ui/button-variants"
import { offerHref } from "../../_lib/links"
import { SheetSubView } from "./SheetSubView"

interface OfferViewProps {
  subtitle: string
  text: string
  url: string | null
  onBack: () => void
  onEdit: () => void
}

export function OfferView({ subtitle, text, url, onBack, onEdit }: OfferViewProps) {
  const href = offerHref(url)
  return (
    <SheetSubView title="L'offre" subtitle={subtitle} onBack={onBack}>
      <OfferText text={text} className="rounded-[18px] bg-muted p-5" />
      <div className="mt-auto flex flex-wrap gap-3">
        {href && (
          <a href={href} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "outline" })}>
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
