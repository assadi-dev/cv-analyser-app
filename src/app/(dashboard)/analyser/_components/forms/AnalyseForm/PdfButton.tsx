"use client"

import type { ChangeEvent, Ref } from "react"
import { Upload } from "lucide-react"
import { buttonVariants } from "@/components/ui/button-variants"
import { useFormField } from "@/components/ui/form"
import { cn } from "@/lib/utils"

interface PdfButtonProps {
  children: string
  /** The only way to give a CV: the label of the field and its error are for it. */
  isAlone: boolean
  onChoose: (file: File) => void
  inputRef?: Ref<HTMLInputElement>
  className?: string
}

/** A label over a real file field: Tab reaches it, Space opens it. */
export function PdfButton({ children, isAlone, onChoose, inputRef, className }: PdfButtonProps) {
  const { formItemId, formDescriptionId, formMessageId, invalid } = useFormField()

  function choose(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    // The same file can be chosen again.
    event.target.value = ""
    if (file) onChoose(file)
  }

  return (
    <label
      className={cn(
        buttonVariants({ variant: "outline" }),
        "relative outline-offset-2 outline-ring has-focus-visible:outline-2",
        className,
      )}
    >
      <Upload aria-hidden="true" />
      {children}
      <input
        ref={inputRef}
        id={isAlone ? formItemId : undefined}
        type="file"
        accept=".pdf,application/pdf"
        aria-describedby={invalid ? `${formDescriptionId} ${formMessageId}` : formDescriptionId}
        aria-invalid={(isAlone && invalid) || undefined}
        onChange={choose}
        className="sr-only"
      />
    </label>
  )
}
