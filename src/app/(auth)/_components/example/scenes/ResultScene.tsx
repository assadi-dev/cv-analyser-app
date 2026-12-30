import { between, boxOf, type Anchors } from "../../../_lib/anchors"
import { boardPan } from "../../../_lib/board-pan"
import { EXAMPLE } from "../../../_lib/example"
import { demandAt, mix, progress, scoreAt, sceneOpacity } from "../../../_lib/example-timeline"
import { DemandPill } from "../DemandPill"
import { ExampleAdvice } from "../ExampleAdvice"
import { ExampleScore } from "../ExampleScore"
import type { SceneProps } from "../SceneLayer"

/** The last flight that has begun says where the score is. */
function scorePlace(anchors: Anchors, { toChat, toBoard, toDashboard }: ReturnType<typeof scoreAt>) {
  const fly = (from: string, to: string, ratio: number, pan = 0) => {
    const start = boxOf(anchors, from)
    return between(boxOf(anchors, "score"), { ...start, x: start.x - pan }, boxOf(anchors, to), ratio)
  }
  if (toBoard >= 1) return fly("score-landed", "score-dashboard", toDashboard, boardPan(anchors))
  if (toBoard > 0) return fly("score-chat", "score-board", toBoard)
  return fly("score", "score-chat", toChat)
}

/**
 * The layout of ExampleResult, piece by piece. The demands come from the foot
 * of the analysis; the score goes on to the chat, to the card of the
 * board, then to the dashboard.
 */
export function ResultScene({ time, anchors }: SceneProps) {
  const opacity = sceneOpacity(time, "result")
  const score = scoreAt(time, EXAMPLE.score)
  const place = scorePlace(anchors, score)

  return (
    <div className="absolute inset-0 flex flex-col gap-5 p-6">
      <div className="flex items-start justify-between gap-6">
        <div className="pt-8" style={{ opacity }}>
          <p className="font-heading text-2xl leading-snug font-bold">{EXAMPLE.summary}</p>
          <p className="text-muted-foreground">{EXAMPLE.offer.title}, {EXAMPLE.offer.city}</p>
        </div>
        <ExampleScore
          anchor="score"
          className="origin-top-left"
          style={{ opacity: score.isFlying ? score.opacity : 0, transform: `translate(${place.x}px, ${place.y}px) scale(${place.scale})` }}
          signStyle={{ opacity: score.signOpacity }}
        >
          {/* The final figure keeps the room: the title must not move while it counts. */}
          <span className="inline-grid justify-items-end *:col-start-1 *:row-start-1">
            <span className="invisible">{EXAMPLE.score}</span>
            <span>{score.value}</span>
          </span>
        </ExampleScore>
      </div>
      <div className="flex flex-wrap gap-2">
        {EXAMPLE.requirements.map(({ label, covered }, index) => {
          const state = demandAt(time, index)
          const end = boxOf(anchors, `demand-${index}`)
          const { x, y, scale } = between(end, covered ? boxOf(anchors, `found-${index}`) : end, end, state.flight)
          return (
            <span
              key={label}
              data-anchor={`demand-${index}`}
              className="origin-top-left"
              style={{ opacity: state.opacity, transform: `translate(${x}px, ${y}px) scale(${scale})` }}
            >
              <DemandPill label={label} covered={covered} style={{ transform: `scale(${state.scale})` }} />
            </span>
          )
        })}
      </div>
      <ExampleAdvice
        style={{ opacity: opacity * progress(time, 8.2, 8.5), transform: `translateY(${mix(16, 0, progress(time, 8.2, 8.7))}px)` }}
      />
    </div>
  )
}
