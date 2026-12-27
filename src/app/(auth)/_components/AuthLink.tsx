import type { ComponentProps } from "react"
import Link from "next/link"
import { cn } from "@/lib/utils"

export function AuthLink({ className, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn("rounded-sm font-bold text-accent-foreground underline underline-offset-4", className)}
      {...props}
    />
  )
}
