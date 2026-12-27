import type { Ref } from "react"
import { CircleAlert, CircleCheck, LoaderCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import type { SetupStatus } from "../_hooks/useAiServiceSetup"

/** Always in the page, even empty: a screen reader only announces a region it already knows. */
export function SetupStatusLine({ status, ref }: { status: SetupStatus; ref?: Ref<HTMLDivElement> }) {
  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="status"
      className={cn(
        "flex w-full items-start gap-2.5 font-semibold text-pretty outline-none empty:hidden",
        status.step === "testing" && "text-muted-foreground",
        status.step === "ready" && "text-success-text",
        status.step === "failed" && "text-danger-text",
      )}
    >
      {status.step === "testing" && (
        <>
          <LoaderCircle className="mt-0.5 size-5 shrink-0 animate-spin" aria-hidden="true" />
          Test en cours
        </>
      )}
      {status.step === "ready" && (
        <>
          <CircleCheck className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          {status.message}
        </>
      )}
      {status.step === "failed" && (
        <>
          <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          {status.message}
        </>
      )}
    </div>
  )
}
