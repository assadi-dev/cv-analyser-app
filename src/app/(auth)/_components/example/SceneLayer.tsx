import type { ReactNode } from "react"
import type { Anchors } from "../../_lib/anchors"
import { sceneOpacity, type SceneId } from "../../_lib/example-timeline"
import { cn } from "@/lib/utils"

export interface SceneProps {
  /** In seconds. */
  time: number
  anchors: Anchors
}

interface SceneLayerProps {
  id: SceneId
  time: number
  className?: string
  children: ReactNode
}

/** A scene fills the card, and starts under the "Exemple" mark. */
export function SceneLayer({ id, time, className, children }: SceneLayerProps) {
  return (
    <div className={cn("absolute inset-0 flex flex-col pt-14", className)} style={{ opacity: sceneOpacity(time, id) }}>
      {children}
    </div>
  )
}
