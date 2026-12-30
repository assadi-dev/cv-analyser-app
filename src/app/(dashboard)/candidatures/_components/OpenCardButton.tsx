import { cn } from "@/lib/utils"
import type { BoardCard } from "@/types"

interface OpenCardButtonProps {
  card: BoardCard
  onOpen: () => void
  className?: string
}

/** The name of the company: opens its sheet. */
export function OpenCardButton({ card, onOpen, className }: OpenCardButtonProps) {
  return (
    <button
      type="button"
      data-open-card={card.id}
      onClick={onOpen}
      className={cn(
        "zone-tactile relative max-w-full cursor-pointer rounded-sm text-left leading-snug font-bold wrap-anywhere hover:underline",
        className,
      )}
    >
      {card.company_name}
    </button>
  )
}
