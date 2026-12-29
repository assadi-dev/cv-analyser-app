import { confettiAt, type Celebration, type ConfettiOrigin } from "../../_lib/confetti"

interface FilmConfettiProps {
  celebration: Celebration
  /** Seconds since the first burst. */
  age: number
  origins: Record<ConfettiOrigin, { x: number; y: number }>
}

/** The confetti of the board, drawn for a given moment: they stop with the film. */
export function FilmConfetti({ celebration, age, origins }: FilmConfettiProps) {
  return (
    <svg className="absolute inset-0 z-20 size-full">
      {confettiAt(age, celebration).map(({ from, x, y, rotation, flip, opacity, size, color, isRound }, index) => (
        <rect
          key={index}
          x={-size / 2}
          y={-size / 2}
          width={size}
          height={size}
          rx={isRound ? size / 2 : 1}
          fill={color}
          opacity={opacity}
          transform={`translate(${origins[from].x + x} ${origins[from].y + y}) rotate(${rotation}) scale(1 ${flip})`}
        />
      ))}
    </svg>
  )
}
