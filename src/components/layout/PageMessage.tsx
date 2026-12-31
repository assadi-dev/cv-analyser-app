import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"
import { Card } from "@/components/ui/Card"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { cn } from "@/lib/utils"

interface PageMessageProps {
  icon: LucideIcon
  title: string
  children: ReactNode
  /** The ways out. Always at least one. */
  actions: ReactNode
  /** Something broke: warning colours, and read out at once. */
  alert?: boolean
  /** "h2" under a page title that stays. */
  heading?: "h1" | "h2"
  className?: string
}

/**
 * Takes the place of a whole page: says what is missing, and how to get out.
 * The card rises, then what it holds, one after the other.
 */
export function PageMessage({ icon: Icon, title, children, actions, alert = false, heading: Heading = "h1", className }: PageMessageProps) {
  return (
    <Card className={cn("arrive mx-auto mt-4 w-full max-w-2xl md:mt-12", className)}>
      <Empty className="px-0 py-10 md:py-14" role={alert ? "alert" : undefined}>
        <EmptyHeader className="max-w-md">
          <EmptyMedia
            variant="icon"
            className={cn("monte rang-0 size-14 rounded-full", alert ? "bg-warning-light text-warning-text" : "bg-secondary text-secondary-foreground")}
          >
            <Icon className="size-7" aria-hidden="true" />
          </EmptyMedia>
          <EmptyTitle>
            <Heading className="monte rang-2 text-2xl leading-snug font-bold">{title}</Heading>
          </EmptyTitle>
          <EmptyDescription className="monte rang-4 text-base text-pretty">{children}</EmptyDescription>
        </EmptyHeader>
        <EmptyContent className="max-w-none flex-row flex-wrap justify-center gap-3 *:monte *:first:rang-6 *:last:rang-8 max-sm:flex-col max-sm:*:w-full">
          {actions}
        </EmptyContent>
      </Empty>
    </Card>
  )
}
