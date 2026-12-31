import type { ReactNode } from "react"
import { Card } from "@/components/ui/Card"
import { LEGAL_UPDATED_AT } from "../_lib/publisher"

export interface LegalSection {
  title: string
  content: ReactNode
}

export function LegalDocument({
  title,
  sections,
  updatedAt = LEGAL_UPDATED_AT,
}: {
  title: string
  sections: LegalSection[]
  updatedAt?: string
}) {
  return (
    <article className="flex flex-col gap-6">
      <header className="arrive flex flex-col gap-2">
        <h1 className="text-3xl leading-tight font-bold md:text-4xl">{title}</h1>
        <p className="text-muted-foreground">Dernière mise à jour : {updatedAt}</p>
      </header>
      <Card padding="lg" className="arrive rang-1 flex flex-col gap-8">
        {sections.map((section) => (
          <section key={section.title} className="flex flex-col gap-3 text-pretty wrap-break-word [&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-2 [&_ul]:pl-5">
            <h2 className="text-xl font-bold">{section.title}</h2>
            {section.content}
          </section>
        ))}
      </Card>
    </article>
  )
}
