"use client"

import { Check, FileText, Pencil, Star, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/Button"
import type { CVSummary } from "@/types"
import { describeCv } from "../../_lib/describe-cv"

interface CvRowProps {
  cv: CVSummary
  isSettingDefault: boolean
  onSetDefault: () => void
  onRename: () => void
  onDelete: () => void
}

export function CvRow({ cv, isSettingDefault, onSetDefault, onRename, onDelete }: CvRowProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-secondary text-secondary-foreground">
        <FileText className="size-5" />
      </span>
      <div className="min-w-0 flex-1 basis-40">
        <p className="font-bold wrap-anywhere">{cv.name}</p>
        <p className="text-sm text-muted-foreground">{describeCv(cv)}</p>
      </div>
      <div className="flex items-center gap-2.5 max-[380px]:gap-2 max-sm:w-full">
        {cv.is_default ? (
          <span className="flex h-8 items-center gap-1.5 rounded-full bg-secondary px-3 text-sm font-bold whitespace-nowrap text-secondary-foreground max-sm:mr-auto">
            <Check className="size-4" strokeWidth={3} aria-hidden="true" />
            Par défaut
          </span>
        ) : (
          <Button
            variant="outline"
            size="sm"
            className="max-[380px]:px-2.5 max-[380px]:[&_svg]:hidden max-sm:mr-auto"
            aria-label={`Mettre par défaut ${cv.name}`}
            loading={isSettingDefault}
            onClick={onSetDefault}
          >
            {!isSettingDefault && <Star aria-hidden="true" />}
            Mettre par défaut
          </Button>
        )}
        <Button variant="outline" size="icon-sm" title="Renommer" aria-label={`Renommer ${cv.name}`} data-rename-cv={cv.id} onClick={onRename}>
          <Pencil aria-hidden="true" />
        </Button>
        <Button variant="danger" size="icon-sm" title="Supprimer" aria-label={`Supprimer ${cv.name}`} data-delete-cv={cv.id} onClick={onDelete}>
          <Trash2 aria-hidden="true" />
        </Button>
      </div>
    </div>
  )
}
