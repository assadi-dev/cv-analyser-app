"use client"

import { useState } from "react"

/** Those that the last change added. None on the first render: everything is then new. */
export function useNewIds(ids: string[]): string[] {
  const key = ids.join("|")
  const [seen, setSeen] = useState({ key, ids, added: [] as string[] })
  if (seen.key !== key) setSeen({ key, ids, added: ids.filter((id) => !seen.ids.includes(id)) })
  return seen.added
}
