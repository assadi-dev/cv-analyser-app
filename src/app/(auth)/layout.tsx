import { LegalLinks } from "@/components/layout/LegalLinks"
import { LogoHeader } from "@/components/layout/LogoHeader"
import { ResultExample } from "./_components/ResultExample"

/** The form on the left, an example of a result on the right. */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <LogoHeader />
      <main className="mx-auto grid w-full max-w-[1240px] flex-1 items-center gap-12 px-4 pt-2 pb-6 *:min-w-0 md:px-8 lg:grid-cols-[29rem_minmax(0,1fr)] lg:gap-20 lg:pb-9">
        {children}
        <ResultExample />
      </main>
      <footer className="mx-auto w-full max-w-[1240px] px-4 pb-4 md:px-8">
        <LegalLinks className="justify-center lg:justify-start" />
      </footer>
    </div>
  )
}
