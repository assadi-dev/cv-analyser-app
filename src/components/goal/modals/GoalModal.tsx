"use client"

import { useId } from "react"
import { Trash2 } from "lucide-react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import type { Goal } from "@/api/goal.api"
import { Button } from "@/components/ui/Button"
import { Modal } from "@/components/ui/Modal"
import { useDeleteGoal } from "@/hooks/useDeleteGoal"
import { useSaveGoal } from "@/hooks/useSaveGoal"
import { goalFormSchema, toFormValues, toGoalInput, type GoalFormValues } from "@/lib/goal/goal.schema"
import { GoalForm } from "../forms/GoalForm"
import type { GoalContext } from "../types"

interface GoalModalProps {
  onClose: () => void
  goal: Goal | null
  context: GoalContext
}

/** Always open: mount it to show it. The form starts from the goal as it is then. */
export function GoalModal({ onClose, goal, context }: GoalModalProps) {
  const formId = useId()
  const save = useSaveGoal()
  const remove = useDeleteGoal()
  const isPending = save.isPending || remove.isPending
  const form = useForm<GoalFormValues>({
    resolver: zodResolver(goalFormSchema),
    defaultValues: toFormValues(goal),
    mode: "onChange",
  })

  return (
    <Modal
      open
      onClose={onClose}
      title={goal ? "Modifier votre objectif" : "Définir un objectif"}
      size="md"
      locked={isPending}
      footer={
        <>
          {goal && (
            <Button variant="danger" className="mr-auto max-sm:w-full" loading={remove.isPending} disabled={isPending} onClick={() => remove.mutate(undefined, { onSuccess: onClose })}>
              {!remove.isPending && <Trash2 aria-hidden="true" />}
              Supprimer
            </Button>
          )}
          <Button variant="outline" className="ml-auto max-sm:flex-1" onClick={onClose}>
            Annuler
          </Button>
          <Button type="submit" form={formId} className="max-sm:flex-1" loading={save.isPending} disabled={isPending}>
            Enregistrer l&apos;objectif
          </Button>
        </>
      }
    >
      <GoalForm
        id={formId}
        form={form}
        goal={goal}
        context={context}
        onSubmit={form.handleSubmit((values) => save.mutate(toGoalInput(values), { onSuccess: onClose }))}
      />
    </Modal>
  )
}
