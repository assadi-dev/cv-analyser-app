import type { CandidatureStatus } from "@/types"

/**
 * Visual definition of each board column.
 *
 * Tailwind classes rather than inline styles: CLAUDE.md forbids inline CSS,
 * and Dice UI composes through `className` — fighting it with `style` props
 * would also break its drag states.
 *
 * Classes are written in full because Tailwind scans source text: a
 * constructed name like `bg-${color}-50` is never emitted.
 *
 * The surfaces come from the `--color-kanban-*` tokens of globals.css, the
 * palette the project already declared for this board.
 *
 * Two of these classes exist to disarm defaults the vendored column carries,
 * without editing it:
 *
 *   `border-transparent` — Dice UI ships a bare `border`, which picks up the
 *   app's default border colour. The columns are told apart by their surface
 *   alone, without an outline.
 *
 *   `dark:bg-kanban-*` — the same colour repeated under `dark:`, which looks
 *   redundant and is not. Dice UI ships `dark:bg-zinc-900`; declaring our own
 *   `dark:` background makes tailwind-merge drop it from the class list
 *   entirely, so the column keeps its colour whatever the `dark` variant
 *   compiles to. globals.css already binds that variant to a class nobody
 *   sets, but that fix lives in the stylesheet — and a stale build cache has
 *   already been seen serving the previous compilation of it. This one holds
 *   in the markup, where no cache can undo it.
 */
export interface BoardColumnConfig {
  status: CandidatureStatus
  label: string
  surface: string
  dot: string
  text: string
  badge: string
}

export const BOARD_COLUMNS: BoardColumnConfig[] = [
  {
    status: "to_send",
    label: "À envoyer",
    surface: "border-transparent bg-kanban-to-send dark:bg-kanban-to-send",
    dot: "bg-neutral",
    text: "text-neutral-text",
    badge: "bg-card text-neutral-text",
  },
  {
    status: "sent",
    label: "Envoyée",
    surface: "border-transparent bg-kanban-sent dark:bg-kanban-sent",
    dot: "bg-info",
    text: "text-info-text",
    badge: "bg-card text-info-text",
  },
  {
    status: "interview",
    label: "Entretien",
    surface: "border-transparent bg-kanban-interview dark:bg-kanban-interview",
    dot: "bg-purple",
    text: "text-purple-text",
    badge: "bg-card text-purple-text",
  },
  {
    status: "rejected",
    label: "Refusée",
    surface: "border-transparent bg-kanban-rejected dark:bg-kanban-rejected",
    dot: "bg-danger",
    text: "text-danger-text",
    badge: "bg-card text-danger-text",
  },
  {
    status: "accepted",
    label: "Acceptée",
    surface: "border-transparent bg-kanban-accepted dark:bg-kanban-accepted",
    dot: "bg-success",
    text: "text-success-text",
    badge: "bg-card text-success-text",
  },
]
