"use client"

import { useWatch } from "react-hook-form"
import { Button } from "@/components/ui/Button"
import { Form } from "@/components/ui/form"
import type { ProfilFormState } from "../../_hooks/useProfilForm"
import { SettingsCard } from "../SettingsCard"
import { ProfilField } from "./ProfilField"

/** What the profile becomes is shown as it is typed. */
export function ProfilForm({ state: { form, isDirty, isPending, submit, cancel } }: { state: ProfilFormState }) {
  const [firstName, lastName, title] = useWatch({ control: form.control, name: ["first_name", "last_name", "professional_title"] })
  const fullName = `${firstName} ${lastName}`.trim()

  return (
    <Form {...form}>
      <form onSubmit={submit} noValidate>
        <SettingsCard
          title="Votre profil"
          footer={
            <>
              {isDirty && <Button variant="outline" onClick={cancel} disabled={isPending}>Annuler</Button>}
              {/* Keeps the focus once it has nothing left to save. */}
              <Button type="submit" disabled={!isDirty} loading={isPending} focusableWhenDisabled>Enregistrer</Button>
            </>
          }
        >
          <div className="flex flex-col gap-5 pb-1">
            <div className="flex items-center gap-4">
              <span
                aria-hidden="true"
                className="flex size-16 shrink-0 items-center justify-center rounded-[20px] bg-secondary font-heading text-3xl font-bold text-secondary-foreground uppercase"
              >
                {fullName[0] ?? "?"}
              </span>
              <div className="min-w-0">
                <p className="truncate text-lg font-bold">{fullName || "Votre nom"}</p>
                <p className="truncate text-muted-foreground">{title.trim() || "Titre non précisé"}</p>
              </div>
            </div>
            <div className="grid items-start gap-5 sm:grid-cols-2">
              <ProfilField name="first_name" label="Prénom" autoComplete="given-name" />
              <ProfilField name="last_name" label="Nom" autoComplete="family-name" />
            </div>
            <ProfilField
              name="professional_title"
              label="Titre professionnel (facultatif)"
              autoComplete="organization-title"
              placeholder="Développeur backend"
            />
          </div>
        </SettingsCard>
      </form>
    </Form>
  )
}
