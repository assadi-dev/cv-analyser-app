import type { ReactNode } from "react"

interface SettingRowProps {
  title: string
  help: ReactNode
  /** To name what `children` holds after the title. */
  titleId?: string
  helpId?: string
  children: ReactNode
}

/** One setting: what it is on the left, what changes it on the right, or under it on a phone. */
export function SettingRow({ title, help, titleId, helpId, children }: SettingRowProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4 first:pt-0 last:pb-1">
      <div className="min-w-0 flex-1 basis-60">
        <p id={titleId} className="font-bold">{title}</p>
        <p id={helpId} className="text-sm text-pretty text-muted-foreground">{help}</p>
      </div>
      {children}
    </div>
  )
}
