import Link from "next/link"
import { cn } from "@/lib/utils"

const PAGES = [
  { href: "/mentions-legales", label: "Mentions légales" },
  { href: "/conditions", label: "Conditions d'utilisation" },
  { href: "/confidentialite", label: "Confidentialité" },
] as const

/** The way to the legal pages, which the law wants within reach everywhere. */
export function LegalLinks({ className }: { className?: string }) {
  return (
    <nav aria-label="Informations légales" className={cn("flex flex-wrap gap-x-5 text-sm", className)}>
      {PAGES.map((page) => (
        <Link
          key={page.href}
          href={page.href}
          className="flex min-h-11 items-center rounded-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
        >
          {page.label}
        </Link>
      ))}
    </nav>
  )
}
