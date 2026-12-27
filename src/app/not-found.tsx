import type { Metadata } from "next"
import Link from "next/link"
import { Briefcase, ChartNoAxesColumn, Compass } from "lucide-react"
import { AppShell } from "@/components/layout/AppShell"
import { PageMessage } from "@/components/layout/PageMessage"
import { buttonVariants } from "@/components/ui/button-variants"

export const metadata: Metadata = { title: "Page introuvable" }

export default function NotFound() {
  return (
    <AppShell>
      <PageMessage
        icon={Compass}
        title="Cette page n'existe pas"
        actions={
          <>
            <Link href="/dashboard" className={buttonVariants({ size: "lg" })}>
              <ChartNoAxesColumn />
              Aller au dashboard
            </Link>
            <Link href="/candidatures" className={buttonVariants({ variant: "outline", size: "lg" })}>
              <Briefcase />
              Voir mes candidatures
            </Link>
          </>
        }
      >
        Le lien est peut-être ancien, ou l&apos;adresse incomplète.
      </PageMessage>
    </AppShell>
  )
}
