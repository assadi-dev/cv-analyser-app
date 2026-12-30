import { cn } from "@/lib/utils"
import type { ReactNode, Ref } from "react"

interface CardProps {
  children: ReactNode
  className?: string
  padding?: "sm" | "md" | "lg"
  ref?: Ref<HTMLDivElement>
}

const PADDING = { sm: "p-4", md: "p-5", lg: "p-6" }

export function Card({ children, className, padding = "md", ref }: CardProps) {
  return (
    <div
      ref={ref}
      data-slot="card"
      className={cn("rounded-xl bg-card text-card-foreground ring-1 ring-foreground/10", PADDING[padding], className)}
    >
      {children}
    </div>
  )
}
