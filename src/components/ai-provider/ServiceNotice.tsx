import type { ReactNode } from "react"
import { CircleAlert } from "lucide-react"

/** Said before anything is saved: what is in use, or its key, is about to go. */
export function ServiceNotice({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="flex items-start gap-2.5 rounded-[15px] bg-warning-light px-4 py-3 font-semibold text-pretty text-warning-text">
      <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
      {children}
    </p>
  )
}
