import { useEffect, useRef } from "react"
import { useCurrentFrame } from "remotion"
import { useAnchors } from "../../_hooks/useAnchors"
import { FPS } from "../../_lib/example-timeline"
import { ExampleBadge } from "./ExampleBadge"
import { AnalysisScene } from "./scenes/AnalysisScene"
import { BoardScene } from "./scenes/BoardScene"
import { ChatScene } from "./scenes/ChatScene"
import { DashboardScene } from "./scenes/DashboardScene"
import { PrepareScene } from "./scenes/PrepareScene"
import { ResultScene } from "./scenes/ResultScene"

/**
 * The scenes, one over the other. No CSS animation or transition in here:
 * they would go on while the film is paused.
 */
export function ExampleFilm({ onCover }: { onCover: (isCovered: boolean) => void }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const time = useCurrentFrame() / FPS
  const anchors = useAnchors(rootRef)
  const isReady = anchors !== null

  useEffect(() => {
    if (!isReady) return
    onCover(true)
    return () => onCover(false)
  }, [isReady, onCover])

  const scene = { time, anchors: anchors ?? {} }
  return (
    <div ref={rootRef} className="@container absolute inset-0 overflow-hidden text-base text-card-foreground">
      <PrepareScene {...scene} />
      <AnalysisScene {...scene} />
      <ChatScene {...scene} />
      <BoardScene {...scene} />
      <DashboardScene {...scene} />
      {/* Last: its demands and its score fly over the others. */}
      <ResultScene {...scene} />
      <ExampleBadge className="absolute top-6 left-6" />
    </div>
  )
}
