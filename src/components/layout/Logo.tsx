import { ScanSearch } from "lucide-react"
import { cn } from "@/lib/utils"
import { APP_NAME } from "@/lib/app-name"

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5 font-heading text-xl font-bold text-foreground", className)}>
      <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <ScanSearch className="size-4.5" aria-hidden="true" />
      </span>
      {APP_NAME}
    </span>
  )
}
