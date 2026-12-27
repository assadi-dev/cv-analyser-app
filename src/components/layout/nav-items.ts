import { Briefcase, ChartNoAxesColumn, ScanSearch, SlidersHorizontal } from "lucide-react"

export const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: ChartNoAxesColumn },
  { href: "/analyser", label: "Analyser", icon: ScanSearch },
  { href: "/candidatures", label: "Candidatures", icon: Briefcase },
  { href: "/parametres", label: "Paramètres", icon: SlidersHorizontal },
] as const

export function isCurrentPage(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`)
}
