import { SearchX } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"

/** Candidatures, but none for these filters. */
export function NoMatch({ onClear }: { onClear: () => void }) {
  return (
    <Empty className="py-14">
      <EmptyHeader>
        <EmptyMedia variant="icon" className="size-12 rounded-full bg-secondary text-secondary-foreground">
          <SearchX aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>
          <h2 className="text-xl font-bold">Aucune candidature trouvée</h2>
        </EmptyTitle>
        <EmptyDescription className="text-base">Aucune ne correspond à ces filtres.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="outline" onClick={onClear}>Effacer les filtres</Button>
      </EmptyContent>
    </Empty>
  )
}
