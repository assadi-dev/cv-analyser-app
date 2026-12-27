"use client"

import { useEffect, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { CV_FILE_QUERY_KEY, fetchCvFile } from "@/app/(dashboard)/parametres/_api/cvs.api"

/** The file of a CV as an address the page can show, and whether the browser can show it. */
export function useCvPreview(cvId: string) {
  const { data: file, isError, isFetching, refetch } = useQuery({
    queryKey: [CV_FILE_QUERY_KEY, cvId],
    queryFn: () => fetchCvFile(cvId),
    // The file of a CV never changes: another file is another CV.
    staleTime: Infinity,
  })
  const [url, setUrl] = useState<string | null>(null)

  useEffect(() => {
    if (!file) return
    const next = URL.createObjectURL(file)
    setUrl(next)
    return () => URL.revokeObjectURL(next)
  }, [file])

  return {
    url,
    isPdf: file?.type === "application/pdf",
    // False on most phones: they open a PDF in another app.
    canShow: file?.type === "application/pdf" && navigator.pdfViewerEnabled,
    isError,
    isFetching,
    refetch,
  }
}
