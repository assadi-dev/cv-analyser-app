import type { Metadata } from "next"
import { headers } from "next/headers"
import { auth } from "@/lib/auth"
import { DashboardClient } from "./_components/DashboardClient"

export const metadata: Metadata = { title: "Dashboard" }

export default async function DashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  return <DashboardClient firstName={session?.user.name?.trim().split(/\s+/)[0] ?? ""} />
}
