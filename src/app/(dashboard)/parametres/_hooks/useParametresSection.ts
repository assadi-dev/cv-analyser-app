"use client"

import { parseAsStringLiteral, useQueryState } from "nuqs"
import { SECTIONS } from "../_types"

/** The section shown, kept in the address: other pages link to it, and "back" returns to the previous one. */
export function useParametresSection() {
  const [section, setSection] = useQueryState(
    "section",
    parseAsStringLiteral(SECTIONS).withDefault("profile").withOptions({ history: "push", scroll: true }),
  )
  return { section, setSection }
}
