import type { ReactNode } from "react"

/** "78 %", with the space that never breaks. The sign is smaller than the figure, and follows its size. */
export function ScoreValue({ score }: { score: ReactNode }) {
  return (
    <span className="whitespace-nowrap">
      {score}
      <span className="text-[0.6em]">&nbsp;%</span>
    </span>
  )
}
