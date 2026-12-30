import Link from "next/link"
import { Zap } from "lucide-react"
import { buttonVariants } from "@/components/ui/button-variants"
import { cn } from "@/lib/utils"

/** The main action of the page. */
export function AnalyseLink({ variant = "primary", className }: { variant?: "primary" | "outline"; className?: string }) {
  return (
    <Link href="/analyser" className={cn(buttonVariants({ variant, size: "lg" }), className)}>
      <Zap aria-hidden="true" />
      Analyser une offre
    </Link>
  )
}
