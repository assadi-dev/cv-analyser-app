import type { useToast } from "@/hooks/useToast"

/** Not a failure: said in a neutral tone. */
export function announceCancelled(toast: ReturnType<typeof useToast>) {
  toast.info("Traitement annulé par l'utilisateur", "Votre CV et votre offre sont gardés.", {
    id: "analyse-cancelled",
  })
}
