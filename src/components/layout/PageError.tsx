"use client"

import { useEffect } from "react"
import { ChartNoAxesColumn, RotateCcw, TriangleAlert } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { buttonVariants } from "@/components/ui/button-variants"
import { logError } from "@/lib/logger"
import { PageMessage } from "./PageMessage"

export function PageError({ error }: { error: unknown }) {
  useEffect(() => logError(error, "PageError"), [error])

  return (
    <PageMessage
      alert
      icon={TriangleAlert}
      title="Cette page a rencontré un problème"
      actions={
        <>
          <Button size="lg" onClick={() => window.location.reload()}>
            <RotateCcw />
            Recharger la page
          </Button>
          {/* A plain link: it loads the application afresh instead of keeping its broken state. */}
          <a href="/dashboard" className={buttonVariants({ variant: "outline", size: "lg" })}>
            <ChartNoAxesColumn />
            Aller au dashboard
          </a>
        </>
      }
    >
      Rechargez-la. Si le problème revient, passez par le dashboard.
    </PageMessage>
  )
}
