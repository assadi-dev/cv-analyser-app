import type { Route } from "next"
import Link from "next/link"
import { Logo } from "./Logo"
import { APP_NAME } from "@/lib/app-name"

/** The header of the pages without navigation. */
export function LogoHeader({ href }: { href?: Route }) {
  return (
    <header className="mx-auto flex w-full max-w-[1240px] px-4 py-4 md:px-8">
      {href ? (
        <Link href={href} aria-label={`${APP_NAME}, accueil`} className="flex min-h-11 items-center rounded-lg">
          <Logo />
        </Link>
      ) : (
        <Logo />
      )}
    </header>
  )
}
