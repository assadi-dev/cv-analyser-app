import type { useToast } from "@/hooks/useToast"

export const CANCELLED_MESSAGE = "Traitement annulé par l'utilisateur"

/** Not a failure: said in a neutral tone. */
export function announceCancelled(toast: ReturnType<typeof useToast>) {
  toast.info(CANCELLED_MESSAGE, "Votre CV et votre offre sont gardés.", {
    id: "analyse-cancelled",
  })
}
