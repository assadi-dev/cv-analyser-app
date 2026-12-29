import type { ReactNode } from "react"
import { MousePointer2 } from "lucide-react"
import { ColumnTitle, columnSurface } from "@/app/(dashboard)/candidatures/_components/board/ColumnTitle"
import { statusConfig } from "@/app/(dashboard)/candidatures/_lib/statuses"
import { cn } from "@/lib/utils"
import type { CandidatureStatus } from "@/types"
import { boxOf, type Box } from "../../../_lib/anchors"
import { boardPan } from "../../../_lib/board-pan"
import { EXAMPLE } from "../../../_lib/example"
import { boardAt, mix, scoreAt } from "../../../_lib/example-timeline"
import { FilmCandidature } from "../FilmCandidature"
import { FilmConfetti } from "../FilmConfetti"
import { SceneLayer, type SceneProps } from "../SceneLayer"

const { moved, sent, interview, accepted } = EXAMPLE.board

/** Between two cards of a column. */
const GAP = 10

interface ColumnProps {
  status: CandidatureStatus
  count: number
  isTarget?: boolean
  anchor?: string
  className?: string
  children: ReactNode
}

function Column({ status, count, isTarget, anchor, className, children }: ColumnProps) {
  const config = statusConfig(status)
  return (
    <div data-anchor={anchor} className={cn(columnSurface, config.surface, "min-w-0 rounded-b-none", isTarget && "border-primary/50", className)}>
      <ColumnTitle status={config} count={count} />
      {children}
    </div>
  )
}

/** A card goes from "Envoyée" to "Entretien", then to "Acceptée", with the confetti the board has for each. */
export function BoardScene({ time, anchors }: SceneProps) {
  const { toInterview, toAccepted, panned, pointer } = boardAt(time)
  const box = (name: string) => boxOf(anchors, `board-${name}`)
  const [home, first, second] = [box("home"), box("interview"), box("accepted")]
  const pan = boardPan(anchors)
  const scrolled = pan * panned
  const step = home.height + GAP

  const lifted = toInterview.lifted + toAccepted.lifted
  // A hand does not go straight.
  const sway = (Math.sin(toInterview.moved * Math.PI) + Math.sin(toAccepted.moved * Math.PI)) * 14
  const card = {
    x: (first.x - home.x) * toInterview.moved + (second.x - first.x) * toAccepted.moved,
    y: (first.y - home.y) * toInterview.moved + (second.y - first.y) * toAccepted.moved + sway + lifted * 6,
  }
  const hand = {
    x: home.x + card.x - scrolled + home.width * 0.62 + mix(70, 0, pointer.reach),
    y: home.y + card.y + home.height * 0.5 + mix(110, 0, pointer.reach),
  }

  const view = box("view")
  /** The bursts of a column, and those from the sides of the film. */
  const originsAt = (place: Box, scroll: number) => ({
    column: { x: place.x - scroll + place.width / 2, y: place.y + place.height / 2 },
    left: { x: 0, y: view.y + view.height * 0.8 },
    right: { x: view.x * 2 + view.width, y: view.y + view.height * 0.8 },
  })

  return (
    <SceneLayer id="board" time={time}>
      <p className="px-6 pb-2.5 font-heading text-2xl leading-snug font-bold">Vos candidatures</p>
      {/* The columns go on under the edges of the card, as on a page. */}
      <div data-anchor="board-view" className="mx-6 flex min-h-0 flex-1">
        <div
          className="grid w-full auto-cols-[calc(50%-5px)] grid-flow-col gap-2.5 @min-[35rem]:auto-cols-[calc((100%-20px)/3)]"
          style={{ transform: `translateX(${-scrolled}px)` }}
        >
          <Column status="sent" count={sent.count - Number(toInterview.isDropped)} className="relative z-10">
            <div data-anchor="board-home" className="relative z-10">
              {toInterview.isDragged && <FilmCandidature candidature={moved} className="absolute inset-0 opacity-40" />}
              <FilmCandidature
                candidature={moved}
                scoreAnchor="score-board"
                isScoreShown={!scoreAt(time, moved.score).isFlying}
                className="relative"
                style={{
                  transform: `translate(${card.x}px, ${card.y}px) rotate(${2 * lifted}deg)`,
                  boxShadow: `0 ${10 * lifted}px ${20 * lifted}px -4px rgb(0 0 0 / ${0.2 * lifted})`,
                }}
              />
            </div>
            {sent.others.map((candidature) => (
              <FilmCandidature
                key={candidature.company}
                candidature={candidature}
                style={{ transform: `translateY(${-step * toInterview.settled}px)` }}
              />
            ))}
          </Column>
          <Column
            status="interview"
            count={interview.count + Number(toInterview.isDropped) - Number(toAccepted.isDropped)}
            isTarget={toInterview.isOver}
          >
            {/* Holds the place of the card, and shows where it comes from once it is taken again. */}
            <div data-anchor="board-interview" className={toAccepted.isDragged ? "opacity-40" : "invisible"}>
              <FilmCandidature candidature={moved} />
            </div>
            {interview.others.map((candidature) => (
              <FilmCandidature
                key={candidature.company}
                candidature={candidature}
                style={{ transform: `translateY(${-step * (1 - toInterview.settled + toAccepted.settled)}px)` }}
              />
            ))}
          </Column>
          <Column status="accepted" count={accepted.count + Number(toAccepted.isDropped)} isTarget={toAccepted.isOver} anchor="board-last">
            <div data-anchor="board-accepted" className="relative">
              <FilmCandidature candidature={moved} scoreAnchor="score-landed" className="invisible" />
              {!toAccepted.isDropped && (
                <p className="absolute inset-0 flex items-center justify-center rounded-[14px] border-2 border-dashed border-input/50 p-4 text-center text-sm text-muted-foreground">
                  Rien ici pour le moment
                </p>
              )}
            </div>
          </Column>
        </div>
      </div>
      <FilmConfetti celebration="interview" age={toInterview.confettiAge} origins={originsAt(first, 0)} />
      <FilmConfetti celebration="accepted" age={toAccepted.confettiAge} origins={originsAt(second, pan)} />
      <MousePointer2
        className="absolute top-0 left-0 z-20 size-6 fill-foreground text-card"
        strokeWidth={1.5}
        style={{ opacity: pointer.opacity, transform: `translate(${hand.x}px, ${hand.y}px) scale(${mix(1, 0.88, lifted)})` }}
      />
    </SceneLayer>
  )
}
