"use client"

import { useEffect } from "react"

/** A file pasted anywhere in the page, even with the focus nowhere. Pasted text goes its usual way. */
export function usePastedFile(onPaste: (file: File) => void, isActive: boolean) {
  useEffect(() => {
    if (!isActive) return
    const paste = (event: ClipboardEvent) => {
      const file = event.clipboardData?.files[0]
      if (!file) return
      event.preventDefault()
      onPaste(file)
    }
    document.addEventListener("paste", paste)
    return () => document.removeEventListener("paste", paste)
  }, [onPaste, isActive])
}
