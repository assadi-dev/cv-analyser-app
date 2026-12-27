import type { ReactNode } from "react"
import { Card } from "@/components/ui/Card"

interface AuthCardProps {
  title: string
  description: string
  children: ReactNode
  /** The way to the other page. */
  footer: ReactNode
}

export function AuthCard({ title, description, children, footer }: AuthCardProps) {
  return (
    <Card className="flex w-full max-w-[29rem] flex-col gap-6 rounded-[22px] px-5 py-6 max-lg:mx-auto sm:px-8 sm:py-8">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-3xl leading-tight font-bold md:text-4xl">{title}</h1>
        <p className="text-pretty text-muted-foreground">{description}</p>
      </div>
      {children}
      <p className="text-center text-muted-foreground">{footer}</p>
    </Card>
  )
}
