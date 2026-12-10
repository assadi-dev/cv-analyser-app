"use client"

import { useCallback, useEffect, useRef } from "react"
import { useToast } from "@/hooks/useToast"
import { appendDictation } from "../_lib/chat-dictation"
import { useSpeechRecognition } from "./useSpeechRecognition"

interface UseChatDictationOptions {
  /** The text in the chat field right now. */
  draft: string
  onDraftChange: (draft: string) => void
  /** Dictation is cut off as soon as the field is locked. */
  enabled: boolean
}

/**
 * Speech to text for the chat field: what is heard goes after what is already
 * typed, live, and stays editable. It never sends anything by itself.
 */
export function useChatDictation({ draft, onDraftChange, enabled }: UseChatDictationOptions) {
  const toast = useToast()
  // What the field held when this dictation began. The browser revises its last
  // words as it listens, so each transcript replaces the previous one on top of
  // this, rather than being added to the field.
  const baseRef = useRef("")

  const { supported, listening, speaking, toggle, abort } = useSpeechRecognition({
    onTranscript: (transcript) => onDraftChange(appendDictation(baseRef.current, transcript)),
    onError: toast.error,
  })

  const toggleDictation = useCallback(() => {
    if (!listening) baseRef.current = draft
    toggle()
  }, [listening, draft, toggle])

  // Typing over a live dictation wins: the next transcript would overwrite it.
  const cancelOnEdit = useCallback(() => {
    if (listening) abort()
  }, [listening, abort])

  useEffect(() => {
    if (!enabled) abort()
  }, [enabled, abort])

  return { supported, listening, speaking, toggleDictation, cancel: abort, cancelOnEdit }
}
