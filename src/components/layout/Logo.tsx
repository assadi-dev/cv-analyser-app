import { cn } from "@/lib/utils"
import { APP_NAME } from "@/lib/app-name"
import LogoMark from "./LogoMark"

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5 font-heading text-xl font-bold text-foreground", className)}>
      <LogoMark />
      {APP_NAME}
    </span>
  )
}
