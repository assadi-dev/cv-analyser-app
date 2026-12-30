"use client"

import { useState } from "react"
import { useUploadCv } from "@/hooks/useUploadCv"
import { checkCvFile } from "@/lib/cv-file"

type ImportState =
  | { phase: "idle"; error?: string }
  | { phase: "importing"; fileName: string }
  | { phase: "done"; fileName: string }

interface CvImportOptions {
  /** Waits for another file at once: the page shows the CV by itself. */
  isContinuous?: boolean
}

/** Imports a CV as soon as it is dropped, chosen or pasted, and hands its id over. */
export function useCvImport(onImported: (cvId: string) => void, { isContinuous = false }: CvImportOptions = {}) {
  const [state, setState] = useState<ImportState>({ phase: "idle" })
  const { mutateAsync: upload } = useUploadCv()

  async function importFile(file: File | null | undefined) {
    if (!file || state.phase === "importing") return
    const error = checkCvFile(file)
    if (error) {
      setState({ phase: "idle", error })
      return
    }
    setState({ phase: "importing", fileName: file.name })
    try {
      const cv = await upload(file)
      onImported(cv.id)
      setState(isContinuous ? { phase: "idle" } : { phase: "done", fileName: file.name })
    } catch {
      // Logged by useUploadCv.
      setState({ phase: "idle", error: `${file.name} n'a pas été importé. Réessayez.` })
    }
  }

  return { state, importFile, reset: () => setState({ phase: "idle" }) }
}

export type CvImport = ReturnType<typeof useCvImport>
