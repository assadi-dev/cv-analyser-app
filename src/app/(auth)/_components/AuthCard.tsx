import type { ReactNode, Ref } from "react"
import { Card } from "@/components/ui/Card"

interface AuthCardProps {
  title: string
  description: ReactNode
  children: ReactNode
  /** The way to the other page. */
  footer: ReactNode
  /** To move the focus there when the card changes under the user. */
  titleRef?: Ref<HTMLHeadingElement>
}

export function AuthCard({ title, description, children, footer, titleRef }: AuthCardProps) {
  return (
    <Card className="arrive flex w-full max-w-[29rem] flex-col gap-6 rounded-[22px] px-5 py-6 max-lg:mx-auto sm:px-8 sm:py-8">
      <div className="flex flex-col gap-1.5">
        <h1 ref={titleRef} tabIndex={titleRef ? -1 : undefined} className="text-2xl leading-tight font-bold outline-none md:text-3xl">{title}</h1>
        <p className="text-sm text-pretty text-muted-foreground">{description}</p>
      </div>
      {children}
      <p className="text-center text-sm text-muted-foreground">{footer}</p>
    </Card>
  )
}
