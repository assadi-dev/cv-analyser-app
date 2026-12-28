"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"

/** The logo of a job board, or its initial without one, or when it does not load. */
export function JobBoardLogo({ name, logo, className }: { name: string; logo: string | null; className?: string }) {
  const [broken, setBroken] = useState<string | null>(null)

  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-secondary font-heading text-lg font-bold text-secondary-foreground uppercase",
        className,
      )}
    >
      {logo && logo !== broken ? (
        // Any site of the user's choosing: next/image would need each one declared.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logo} alt="" referrerPolicy="no-referrer" className="size-full object-contain" onError={() => setBroken(logo)} />
      ) : (
        name[0]
      )}
    </span>
  )
}
