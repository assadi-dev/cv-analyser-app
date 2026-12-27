"use client"

import type { ReactNode } from "react"
import { RotateCcw, ServerOff } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"

interface LoadErrorProps {
  title: string
  children: ReactNode
  onRetry: () => void
  isRetrying: boolean
}

/** Takes the place of what did not load, inside a card. */
export function LoadError({ title, children, onRetry, isRetrying }: LoadErrorProps) {
  return (
    <Empty role="alert" className="px-0 py-8 md:p-8">
      <EmptyHeader>
        <EmptyMedia variant="icon" className="size-14 rounded-full bg-warning-light text-warning-text">
          <ServerOff className="size-7" aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle><h3 className="text-xl leading-snug font-bold">{title}</h3></EmptyTitle>
        <EmptyDescription className="text-base text-pretty">{children}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button onClick={onRetry} loading={isRetrying}>
          {!isRetrying && <RotateCcw aria-hidden="true" />}
          Réessayer
        </Button>
      </EmptyContent>
    </Empty>
  )
}
