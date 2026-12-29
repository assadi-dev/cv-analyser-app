import { LogoHeader } from "@/components/layout/LogoHeader"
import { ResultExample } from "./_components/ResultExample"

/** The form on the left, an example of a result on the right. */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <LogoHeader />
      <main className="mx-auto grid w-full max-w-[1240px] flex-1 items-center gap-12 px-4 pt-2 pb-12 *:min-w-0 md:px-8 lg:grid-cols-[29rem_minmax(0,1fr)] lg:gap-20 lg:pb-24">
        {children}
        <ResultExample />
      </main>
    </div>
  )
}
