"use client"

import { Zap } from "lucide-react"
import { useCvs } from "@/app/(dashboard)/parametres/_hooks/useCvs"
import { Button } from "@/components/ui/Button"
import { Card } from "@/components/ui/Card"
import { Form } from "@/components/ui/form"
import { useAnalyseForm } from "../../../_hooks/useAnalyseForm"
import { CvField } from "./CvField"
import { OfferField } from "./OfferField"

export function AnalyseForm() {
  const { cvs, isLoading } = useCvs()
  const { form, save, fillExample, submit } = useAnalyseForm(cvs)

  return (
    <Form {...form}>
      <form onSubmit={submit} noValidate>
        <Card padding="sm" className="flex flex-col gap-5 overflow-hidden">
          <CvField cvs={cvs} isLoading={isLoading} onEdited={save} />
          <OfferField onEdited={save} onFillExample={fillExample} />
          <div className="-mx-4 -mb-4 border-t bg-muted/50 p-4 pb-5">
            <Button type="submit" size="lg" className="w-full">
              <Zap aria-hidden="true" />
              Lancer l&apos;analyse
            </Button>
          </div>
        </Card>
      </form>
    </Form>
  )
}
