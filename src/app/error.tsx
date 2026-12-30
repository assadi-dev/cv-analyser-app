"use client"

import { AppShell } from "@/components/layout/AppShell"
import { PageError } from "@/components/layout/PageError"

/**
 * The one error page of the application, top bar included. Do not add another
 * in `(dashboard)`: inside `<main>`, it makes one load in ten fail to hydrate
 * (React error 418, seen with Next 16.1.6 when the browser cache is empty).
 */
export default function RootError({ error }: { error: Error & { digest?: string } }) {
  return (
    <AppShell>
      <PageError error={error} />
    </AppShell>
  )
}
