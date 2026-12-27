import type { Metadata } from "next"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { LogoHeader } from "@/components/layout/LogoHeader"
import { auth } from "@/lib/auth"
import { loginUrl } from "@/lib/login-url"
import { AiServiceForm } from "./_components/forms/AiServiceForm"

export const metadata: Metadata = { title: "Bienvenue" }

/** After the registration, before the dashboard: the choice of the AI service. */
export default async function WelcomePage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) redirect(loginUrl("requise", "/bienvenue"))

  const firstName = session.user.name?.trim().split(/\s+/)[0]

  return (
    <>
      <LogoHeader />
      <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 pt-4 pb-16 md:pt-8">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl leading-tight font-bold wrap-anywhere md:text-4xl">
            {firstName ? `Bienvenue, ${firstName}` : "Bienvenue"}
          </h1>
          <p className="text-pretty text-muted-foreground">
            Quel service d&apos;IA doit comparer vos CV aux offres ? Vous pourrez en changer dans les paramètres.
          </p>
        </div>
        {/* In production, "localhost" is the server, not the user's computer. */}
        <AiServiceForm allowLocal={process.env.NODE_ENV !== "production"} />
      </main>
    </>
  )
}
