"use client"

import type { ReactNode } from "react"
import { Pencil, Target } from "lucide-react"
import type { Goal } from "@/api/goal.api"
import ModalPresence from "@/components/motion/ModalPresence"
import { Button } from "@/components/ui/Button"
import { useModal } from "@/hooks/useModal"
import { cn } from "@/lib/utils"
import { GoalModal } from "./modals/GoalModal"
import type { GoalContext } from "./types"

interface GoalHeadingProps {
  goal: Goal | null
  context: GoalContext
  /** With a goal: what it is called, and where it stands. */
  title: string
  children: ReactNode
}

/** The title of the goal and the button that sets or changes it. */
export function GoalHeading({ goal, context, title, children }: GoalHeadingProps) {
  const modal = useModal()

  return (
    <div className={cn("flex gap-3", goal ? "items-start justify-between" : "flex-col items-start")}>
      <div className="flex min-w-0 flex-col gap-1">
        <h2 className="text-xl leading-snug font-bold">{goal ? title : "Fixez-vous un cap"}</h2>
        {goal ? children : (
          <p className="text-pretty text-muted-foreground">
            Un rythme, un score, une échéance. Vous pourrez tout changer plus tard.
          </p>
        )}
      </div>
      {/* The same button in both cases: the focus comes back to it when the modal closes. */}
      <Button variant="outline" size={goal ? "sm" : "md"} onClick={() => modal.open()}>
        {goal ? <Pencil aria-hidden="true" /> : <Target aria-hidden="true" />}
        {goal ? "Modifier" : "Définir un objectif"}
      </Button>
      <ModalPresence>
        {modal.isOpen && <GoalModal onClose={modal.close} goal={goal} context={context} />}
      </ModalPresence>
    </div>
  )
}
