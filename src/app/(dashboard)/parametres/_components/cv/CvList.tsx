"use client"

import { useState } from "react"
import { focusVisible } from "@/lib/focus"
import type { CVSummary } from "@/types"
import { useDeleteCv } from "../../_hooks/useDeleteCv"
import { useRenameCv } from "../../_hooks/useRenameCv"
import { useSetDefaultCv } from "../../_hooks/useSetDefaultCv"
import { RenameCvForm } from "../forms/RenameCvForm"
import { CvRow } from "./CvRow"
import { DeleteCv } from "./DeleteCv"

/** One CV at a time can be renamed, or about to be deleted. */
type Edited = { id: string; action: "rename" | "delete" } | null

export function CvList({ cvs }: { cvs: CVSummary[] }) {
  const [edited, setEdited] = useState<Edited>(null)
  const { mutate: rename, isPending: isRenaming } = useRenameCv()
  const { mutate: setDefault, isPending: isSetting, variables: chosen } = useSetDefaultCv()
  const { mutate: remove, isPending: isDeleting } = useDeleteCv()

  function close(focusOn: string) {
    setEdited(null)
    focusVisible(focusOn)
  }

  return (
    <ul aria-label="CV enregistrés" className="flex flex-col divide-y rounded-xl border">
      {cvs.map((cv) => {
        const action = edited?.id === cv.id ? edited.action : null
        const renameButton = `[data-rename-cv="${cv.id}"]`
        return (
          <li key={cv.id} className="p-4">
            {action === "rename" ? (
              <RenameCvForm
                name={cv.name}
                isPending={isRenaming}
                onCancel={() => close(renameButton)}
                onRename={(name) =>
                  name === cv.name ? close(renameButton) : rename({ id: cv.id, name }, { onSuccess: () => close(renameButton) })
                }
              />
            ) : action === "delete" ? (
              <DeleteCv
                cv={cv}
                isPending={isDeleting}
                onCancel={() => close(`[data-delete-cv="${cv.id}"]`)}
                onConfirm={() => remove(cv, { onSuccess: () => close("[data-cv-file]") })}
              />
            ) : (
              <CvRow
                cv={cv}
                isSettingDefault={isSetting && chosen?.id === cv.id}
                // The button goes away, its neighbour stays.
                onSetDefault={() => setDefault(cv, { onSuccess: () => focusVisible(renameButton) })}
                onRename={() => setEdited({ id: cv.id, action: "rename" })}
                onDelete={() => setEdited({ id: cv.id, action: "delete" })}
              />
            )}
          </li>
        )
      })}
    </ul>
  )
}
