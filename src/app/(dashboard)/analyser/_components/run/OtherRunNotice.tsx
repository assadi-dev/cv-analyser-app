"use client"

import Link from "next/link"
import { buttonVariants } from "@/components/ui/button-variants"
import { useTrackedAnalysis } from "@/hooks/useTrackedAnalysis"
import { cn } from "@/lib/utils"

/** What a launch button that waits is described by. */
export const OTHER_RUN_NOTICE_ID = "autre-analyse"

/** Why this analysis cannot be launched yet, and the way to the one that runs. */
export function OtherRunNotice() {
  const running = useTrackedAnalysis()

  return (
    <div className="flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-3">
      <p id={OTHER_RUN_NOTICE_ID} className="min-w-0 flex-1 basis-64 text-sm text-pretty text-neutral-text">
        <b className="block text-base text-foreground">Une autre analyse est en cours</b>{" "}
        Vous pourrez lancer celle-ci dès qu&apos;elle sera terminée.
      </p>
      {running && (
        <Link href={running.href} className={cn(buttonVariants({ variant: "outline", size: "sm" }), "max-sm:w-full")}>
          Voir l&apos;analyse en cours
        </Link>
      )}
    </div>
  )
}
