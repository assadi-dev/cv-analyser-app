import { LegalLinks } from "@/components/layout/LegalLinks"
import { LogoHeader } from "@/components/layout/LogoHeader"

/** Open to everyone, signed in or not. */
export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <LogoHeader href="/" />
      <main className="mx-auto w-full max-w-2xl px-4 pt-4 pb-8 md:pt-8">{children}</main>
      <footer className="mx-auto w-full max-w-2xl px-4 pb-8">
        <LegalLinks className="justify-center" />
      </footer>
    </>
  )
}
