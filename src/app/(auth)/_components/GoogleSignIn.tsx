"use client"

import { Button } from "@/components/ui/Button"
import { Separator } from "@/components/ui/separator"
import { useGoogleSignIn } from "../_hooks/useGoogleSignIn"
import { GoogleLogo } from "./GoogleLogo"

interface GoogleSignInProps {
  destination: string
  /** The form below is being sent. */
  disabled: boolean
}

export function GoogleSignIn({ destination, disabled }: GoogleSignInProps) {
  const { signInWithGoogle, isPending } = useGoogleSignIn(destination)

  return (
    <>
      <Button variant="outline" size="lg" className="w-full" onClick={signInWithGoogle} loading={isPending} disabled={disabled}>
        {!isPending && <GoogleLogo />}
        Continuer avec Google
      </Button>
      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        <Separator className="flex-1" />
        ou avec votre e-mail
        <Separator className="flex-1" />
      </div>
    </>
  )
}
