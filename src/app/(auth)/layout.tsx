import { redirect } from "next/navigation"
import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { HOME_PATH } from "@/lib/login-url"
import { LogoHeader } from "@/components/layout/LogoHeader"
import { ResultExample } from "./_components/ResultExample"

/** Login and registration: the form on the left, an example of a result on the right. */
export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (session) redirect(HOME_PATH)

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
