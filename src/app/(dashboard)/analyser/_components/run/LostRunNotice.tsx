import { CircleAlert, CircleStop } from "lucide-react"
import type { LostRun } from "@/store/analyse.store"
import { describeCvError, describeFailure } from "../../_lib/analyse-failure"

/** What happened to the analysis a reload took away, and what is left to do. */
export function LostRunNotice({ lost: { failure, hasOffer } }: { lost: LostRun }) {
  const Icon = failure ? CircleAlert : CircleStop
  const cvError = failure && describeCvError(failure.code)

  return (
    <div role="status" className="flex items-start gap-3 rounded-[15px] bg-warning-light px-4 py-3 text-warning-text">
      <Icon className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
      <div>
        <p className="font-bold">{failure ? "Votre analyse a échoué" : "Votre analyse a été interrompue"}</p>
        <p>
          {cvError ?? (
            <>
              {failure ? `${describeFailure(failure).title}. ` : "La page a été rechargée ou fermée avant la fin. "}
              {hasOffer ? "Votre CV et l'offre sont toujours là : vous pouvez relancer." : "Votre CV est toujours choisi : recollez l'offre, puis relancez."}
            </>
          )}
        </p>
      </div>
    </div>
  )
}
