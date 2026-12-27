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
import { DeleteAccountModal } from "./modals/DeleteAccountModal"
import { SettingRow } from "./SettingRow"
import { SettingsCard } from "./SettingsCard"

export function AccountSection({ email }: { email: string }) {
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
        <div className="flex flex-wrap items-center justify-between gap-4 pb-1">
          <div className="min-w-0">
            <p className="font-bold break-all">{email}</p>
            {signInMethods.length > 0 && (
              <p className="text-sm text-muted-foreground">{describeSignInMethods(signInMethods)}</p>
            )}
          </div>
          <Button variant="outline" className="max-sm:w-full" loading={isLeaving} onClick={() => void leave()}>
            {!isLeaving && <LogOut aria-hidden="true" />}
            Se déconnecter
          </Button>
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
