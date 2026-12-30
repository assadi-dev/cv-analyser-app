import { LOGO_SHAPE } from "@/lib/logo"
import { cn } from "@/lib/utils"

/** The symbol of the logo on its violet tile. Decorative: the name is written next to it. */
export default function LogoMark({ className }: { className?: string }) {
  const { size, left, right, stroke, relief, tileRadius } = LOGO_SHAPE

  return (
    <svg viewBox={`0 0 ${size} ${size}`} className={cn("size-8 shrink-0", className)} aria-hidden="true">
      <rect width={size} height={size} rx={tileRadius} className="fill-primary" />
      {/* Larger than in the drawing: the tile is small. */}
      <g transform="translate(512 512) scale(1.3) translate(-512 -512)" strokeWidth={stroke} strokeLinejoin="round">
        <g transform={`translate(0 ${relief})`} className="fill-(--relief-fort) stroke-(--relief-fort)">
          <polygon points={left} />
          <polygon points={right} />
        </g>
        <polygon points={left} className="fill-white stroke-white" />
        <polygon points={right} className="fill-(--relief-doux) stroke-(--relief-doux)" />
      </g>
    </svg>
  )
}
