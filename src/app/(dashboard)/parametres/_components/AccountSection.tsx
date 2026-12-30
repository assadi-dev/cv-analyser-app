"use client"

import { useState } from "react"
import { LogOut, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { useApplicationStats } from "@/hooks/useApplicationStats"
import { useModal } from "@/hooks/useModal"
import { useSignOut } from "@/hooks/useSignOut"
import { findVisible } from "@/lib/focus"
import { useClearCandidatures } from "../_hooks/useClearCandidatures"
import { useDeleteAccount } from "../_hooks/useDeleteAccount"
import { useSignInMethods } from "../_hooks/useSignInMethods"
import { describeCandidatures } from "../_lib/describe-candidatures"
import { describeSignInMethods } from "../_lib/sign-in-methods"
import { ClearCandidaturesModal } from "./modals/ClearCandidaturesModal"
import { ChangeEmailForm } from "./forms/ChangeEmailForm"
import { DeleteAccountModal } from "./modals/DeleteAccountModal"
import { SettingRow } from "./SettingRow"
import { SettingsCard } from "./SettingsCard"

export function AccountSection({ email, canChangeEmail }: { email: string; canChangeEmail: boolean }) {
  const signOut = useSignOut()
  const [isLeaving, setIsLeaving] = useState(false)
  const signInMethods = useSignInMethods()
  const { data: stats } = useApplicationStats()
  const clearModal = useModal()
  const deleteModal = useModal()
  const { mutate: clear, isPending: isClearing } = useClearCandidatures()
  // Still pending once done: the page is leaving for the login one.
  const { mutate: deleteAccount, isPending: isDeleting, isSuccess: isDeleted } = useDeleteAccount()
  const total = stats?.total

  async function leave() {
    setIsLeaving(true)
    await signOut()
    setIsLeaving(false)
  }

  return (
    <>
      <SettingsCard title="Connexion">
        <div className="flex flex-col gap-4 pb-1">
          <ChangeEmailForm email={email} canChange={canChangeEmail} />
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="min-w-0 text-sm text-muted-foreground">
              {signInMethods.length > 0 && describeSignInMethods(signInMethods)}
            </p>
            <Button variant="outline" className="max-sm:w-full" loading={isLeaving} onClick={() => void leave()}>
              {!isLeaving && <LogOut aria-hidden="true" />}
              Se déconnecter
            </Button>
          </div>
        </div>
      </SettingsCard>

      <SettingsCard title="Supprimer vos données">
        <div className="divide-y">
          <SettingRow title="Vos candidatures" help={describeCandidatures(total)}>
            <Button variant="danger" className="max-sm:w-full" disabled={total === 0} onClick={() => clearModal.open()}>
              <Trash2 aria-hidden="true" />
              Effacer les candidatures
            </Button>
          </SettingRow>
          <SettingRow title="Votre compte" help="Avec votre profil, vos CV, vos analyses et vos candidatures">
            <Button variant="danger" className="max-sm:w-full" data-delete-account onClick={() => deleteModal.open()}>
              <Trash2 aria-hidden="true" />
              Supprimer le compte
            </Button>
          </SettingRow>
        </div>
      </SettingsCard>

      <ClearCandidaturesModal
        isOpen={clearModal.isOpen}
        total={total}
        isPending={isClearing}
        onClose={clearModal.close}
        onConfirm={() => clear(undefined, { onSuccess: clearModal.close })}
        // Nothing left to clear: the button that opened it is disabled.
        finalFocus={() => (total === 0 ? findVisible("[data-delete-account]") : true)}
      />
      <DeleteAccountModal
        isOpen={deleteModal.isOpen}
        isPending={isDeleting || isDeleted}
        onClose={deleteModal.close}
        onConfirm={() => deleteAccount()}
      />
    </>
  )
}
