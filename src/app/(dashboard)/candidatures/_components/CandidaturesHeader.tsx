import { Plus } from "lucide-react"
import { PageHeader } from "@/components/layout/PageHeader"
import { Button } from "@/components/ui/Button"

interface CandidaturesHeaderProps {
  onAdd: () => void
}

export function CandidaturesHeader({ onAdd }: CandidaturesHeaderProps) {
  return (
    <PageHeader title="Vos candidatures">
      <Button onClick={onAdd}>
        <Plus /> Ajouter
      </Button>
    </PageHeader>
  )
}
