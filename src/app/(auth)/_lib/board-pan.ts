import { boxOf, type Anchors } from "./anchors"

/** How far the board has to scroll to show its last column: nothing when the three of them fit. */
export function boardPan(anchors: Anchors): number {
  const view = boxOf(anchors, "board-view")
  const last = boxOf(anchors, "board-last")
  return Math.max(0, last.x + last.width - view.x - view.width)
}
