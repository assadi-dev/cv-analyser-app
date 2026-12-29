"use client"

import { LogOut, Mail, Trash2 } from "lucide-react"
import { PageMessage } from "@/components/layout/PageMessage"
import { Button } from "@/components/ui/Button"
import { useModal } from "@/hooks/useModal"
import { useSignOut } from "@/hooks/useSignOut"
import { useResendLink } from "../../_hooks/useResendLink"
import { DeleteAccountModal } from "../../parametres/_components/modals/DeleteAccountModal"
import { useDeleteAccount } from "../../parametres/_hooks/useDeleteAccount"

/** In place of every page once the time to confirm is over: the API refuses the rest. */
export function PausedAccount({ email }: { email: string }) {
  const { mutate: resend, isPending } = useResendLink()
  const signOut = useSignOut()
  const deleteModal = useModal()
  // Still pending once done: the page is leaving for the login one.
  const { mutate: deleteAccount, isPending: isDeleting, isSuccess: isDeleted } = useDeleteAccount()

  return (
    <>
      <PageMessage
        icon={Mail}
        title="Confirmez votre adresse pour continuer"
        actions={
          <>
            <Button loading={isPending} onClick={() => resend()}>
              Recevoir un nouveau lien
            </Button>
            <Button variant="outline" onClick={() => void signOut()}>
              <LogOut aria-hidden="true" />
              Se déconnecter
            </Button>
            <Button variant="danger" onClick={() => deleteModal.open()}>
              <Trash2 aria-hidden="true" />
              Supprimer le compte
            </Button>
          </>
        }
      >
        Votre compte est en pause. Vos CV, vos analyses et vos candidatures sont conservés. Ouvrez le lien envoyé à{" "}
        <strong className="wrap-anywhere text-foreground">{email}</strong> pour les retrouver.
      </PageMessage>
      <DeleteAccountModal
        isOpen={deleteModal.isOpen}
        isPending={isDeleting || isDeleted}
        onClose={deleteModal.close}
        onConfirm={() => deleteAccount()}
      />
    </>
  )
}
