"use client"

import { useEffect, useState } from "react"
import { useToast } from "@/hooks/useToast"
import { logError } from "@/lib/logger"

const SHOWN_MS = 2000

export function useCopy() {
  const toast = useToast()
  const [isCopied, setIsCopied] = useState(false)

  useEffect(() => {
    if (!isCopied) return
    const timer = setTimeout(() => setIsCopied(false), SHOWN_MS)
    return () => clearTimeout(timer)
  }, [isCopied])

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text)
      setIsCopied(true)
    } catch (error) {
      logError(error, "useCopy")
      toast.error("Le texte n'a pas été copié", "Sélectionnez-le, puis copiez-le.")
    }
  }

  return { isCopied, copy }
}
