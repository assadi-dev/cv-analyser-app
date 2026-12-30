"use client"

import { useEffect, useRef, useState } from "react"
import { useMutation } from "@tanstack/react-query"
import { useToast } from "@/hooks/useToast"
import { logError } from "@/lib/logger"
import type { BoardCard } from "@/types"
import { updateCandidature } from "../_api/candidatures.api"
import { currentPlace, placeCard } from "../_lib/board"
import { useBoardCache } from "./useBoardCache"

const TYPING_PAUSE = 700

/** Saves the notes of a candidature while they are typed, and what is left when they are closed. */
export function useNotesAutosave(card: BoardCard) {
  const board = useBoardCache()
  const toast = useToast()
  const [text, setText] = useState(card.notes ?? "")
  /** What the server has been given last. */
  const sentRef = useRef(text)
  const timerRef = useRef<number | undefined>(undefined)

  const { mutate, variables, isPending, isError, isSuccess } = useMutation({
    scope: { id: `notes-${card.id}` },
    mutationFn: (notes: string) => updateCandidature(card.id, { notes: notes.trim() || null }),
    onMutate: (notes) => {
      // In place, and at once: closed and opened again, the notes show what was typed.
      board.write((columns) => {
        const place = currentPlace(columns, card.id)
        const current = place && columns[place.status].find((other) => other.id === card.id)
        return place && current ? placeCard(columns, { ...current, notes: notes.trim() || null }, place) : columns
      })
    },
    onSuccess: () => void toast.dismiss(`notes-${card.id}`),
    onError: (error, notes) => {
      logError(error, "useNotesAutosave")
      toast.error(`Vos notes sur ${card.company_name} n'ont pas été enregistrées.`, undefined, {
        id: `notes-${card.id}`,
        duration: Infinity,
        action: { label: "Réessayer", onClick: () => mutate(notes) },
      })
    },
  })

  function save(notes: string) {
    window.clearTimeout(timerRef.current)
    if (notes === sentRef.current) return
    sentRef.current = notes
    mutate(notes)
  }

  function write(notes: string) {
    setText(notes)
    window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => save(notes), TYPING_PAUSE)
  }

  // The last words, typed just before the notes were closed.
  const saveRef = useRef<() => void>(() => undefined)
  useEffect(() => {
    saveRef.current = () => save(text)
  })
  useEffect(() => () => saveRef.current(), [])

  const state = isPending ? "saving" : isError ? "failed" : isSuccess && text === variables ? "saved" : "idle"
  return { text, write, saveNow: () => save(text), state } as const
}
