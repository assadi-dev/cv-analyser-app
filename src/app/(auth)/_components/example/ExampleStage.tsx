"use client"

import { lazy, Suspense, useRef, useState, type ReactNode } from "react"
import { Card } from "@/components/ui/Card"
import { cn } from "@/lib/utils"
import { useAnimationAllowed } from "../../_hooks/useAnimationAllowed"
import { useElementSize } from "../../_hooks/useElementSize"
import { ExampleBoundary } from "./ExampleBoundary"

/** Remotion comes with it, and only with it: never on a phone, nor when less motion is asked for. */
const ExamplePlayer = lazy(() => import("./ExamplePlayer").then(({ ExamplePlayer }) => ({ default: ExamplePlayer })))

interface ExampleStageProps {
  children: ReactNode
  /** True while the animation runs, false when it is paused or away. */
  onPlayingChange: (isPlaying: boolean) => void
}

/**
 * The still example, and the animation over it once it is ready. The still one
 * stays underneath: it gives the card its height, so nothing moves around it,
 * and it is there if the animation fails.
 */
export function ExampleStage({ children, onPlayingChange }: ExampleStageProps) {
  const isAllowed = useAnimationAllowed()
  const stillRef = useRef<HTMLDivElement>(null)
  const size = useElementSize(stillRef)
  const [isCovered, setIsCovered] = useState(false)

  return (
    <Card className="relative rounded-[22px] p-0">
      <div ref={stillRef} data-testid="still-example" className={cn("flex flex-col gap-5 p-6", isCovered && "opacity-0")}>
        {children}
      </div>
      {isAllowed && size && (
        <ExampleBoundary>
          <Suspense fallback={null}>
            <ExamplePlayer size={size} onCover={setIsCovered} onPlayingChange={onPlayingChange} />
          </Suspense>
        </ExampleBoundary>
      )}
    </Card>
  )
}
