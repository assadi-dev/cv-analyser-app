"use client"

import Link from "next/link"
import { ArrowRight, Zap } from "lucide-react"
import { AiServiceFields } from "@/components/ai-provider/AiServiceFields"
import { ServiceStatusLine } from "@/components/ai-provider/ServiceStatusLine"
import { WarmBackground } from "@/components/layout/WarmBackground"
import { Button } from "@/components/ui/Button"
import { buttonVariants } from "@/components/ui/button-variants"
import { Card } from "@/components/ui/Card"
import { Form } from "@/components/ui/form"
import { useAiServiceSetup } from "../../_hooks/useAiServiceSetup"

export function AiServiceForm({ allowLocal }: { allowLocal: boolean }) {
  const { form, onSubmit, status, statusRef, continueRef } = useAiServiceSetup(allowLocal)
  const isTesting = status.step === "testing"
  const isReady = status.step === "ready"

  return (
    <Form {...form}>
      <WarmBackground level={isReady ? 1 : 0.65} />
      <form onSubmit={onSubmit} noValidate>
        <Card className="flex flex-col gap-5 overflow-hidden">
          <AiServiceFields allowLocal={allowLocal} disabled={isTesting} />
          <div className="-mx-5 -mb-5 flex flex-wrap justify-end gap-3 border-t bg-muted/50 p-5 max-sm:flex-col-reverse">
            {isReady ? (
              <Link ref={continueRef} href="/dashboard" className={buttonVariants({ size: "lg" })}>
                Continuer
                <ArrowRight aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link href="/dashboard" className={buttonVariants({ variant: "outline", size: "lg" })}>
                  Plus tard
                </Link>
                <Button type="submit" size="lg" loading={isTesting}>
                  {!isTesting && <Zap aria-hidden="true" />}
                  Tester la connexion
                </Button>
              </>
            )}
            <div className="contents sm:*:order-first">
              <ServiceStatusLine ref={statusRef} status={status} />
            </div>
          </div>
        </Card>
      </form>
    </Form>
  )
}
