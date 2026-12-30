import { cn } from "@/lib/utils"

/**
 * The app's loading ring. It is decorative: the text next to it says what is
 * loading. It has no size of its own, so that a button can set it.
 */
export function RingSpinner({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={cn("animate-spin", className)} viewBox="0 0 24 24" fill="none">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
    </svg>
  )
}
