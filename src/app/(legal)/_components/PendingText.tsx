import { Card } from "@/components/ui/Card"

/** Until the owner of the project provides the text. To remove before going live. */
export function PendingText({ title }: { title: string }) {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl leading-tight font-bold md:text-4xl">{title}</h1>
      <Card padding="lg">
        <p className="text-pretty">Ce texte est en cours de rédaction. Il sera publié ici avant l&apos;ouverture du service.</p>
      </Card>
    </div>
  )
}
