import type { ReactNode, Ref } from "react"
import { CircleAlert } from "lucide-react"

/** Why the form was refused. Takes the focus, so it is seen and read out. */
export function AuthAlert({ children, ref }: { children: ReactNode; ref?: Ref<HTMLParagraphElement> }) {
  return (
    <p
      ref={ref}
      tabIndex={-1}
      role="alert"
      className="flex items-start gap-2.5 rounded-[15px] border-2 border-(--contour-danger) bg-danger-light px-4 py-3 font-semibold text-danger-text outline-none"
    >
      <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  )
}
