import type { Ref } from "react"
import { CircleAlert, CircleCheck } from "lucide-react"
import { RingSpinner } from "@/components/loading-ui/ring-spinner"
import { cn } from "@/lib/utils"

export type ServiceStatus =
  | { step: "idle" }
  | { step: "testing" }
  | { step: "ready"; message: string }
  /** Saved, but the model or the key is still to come. */
  | { step: "incomplete"; message: string }
  | { step: "failed"; message: string }

/** Always in the page, even empty: a screen reader only announces a region it already knows. */
export function ServiceStatusLine({ status, ref }: { status: ServiceStatus; ref?: Ref<HTMLDivElement> }) {
  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="status"
      className={cn(
        "flex w-full min-w-0 items-start gap-2.5 font-semibold text-pretty outline-none empty:hidden",
        status.step === "testing" && "text-muted-foreground",
        status.step === "ready" && "text-success-text",
        status.step === "incomplete" && "text-warning-text",
        status.step === "failed" && "text-danger-text",
      )}
    >
      {status.step === "testing" && (
        <>
          <RingSpinner className="mt-0.5 size-5 shrink-0" />
          Test en cours
        </>
      )}
      {status.step === "ready" && (
        <>
          <CircleCheck className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          {status.message}
        </>
      )}
      {(status.step === "failed" || status.step === "incomplete") && (
        <>
          <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          {status.message}
        </>
      )}
    </div>
  )
}
