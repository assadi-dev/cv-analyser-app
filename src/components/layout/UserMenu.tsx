"use client"

import { LogOut } from "lucide-react"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/Button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useSignOut } from "@/hooks/useSignOut"
import { initials } from "./initials"

export interface ShellUser {
  name: string
  email: string
  image?: string | null
}

/** The signed-in user's picture, at the end of the top bar: who is here, and the way out. */
export function UserMenu({ user }: { user: ShellUser }) {
  const signOut = useSignOut()
  const name = user.name.trim()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" size="icon" className="rounded-full [--tranche:0px]" />}
        aria-label={`Menu du compte de ${name || user.email}`}
      >
        <Avatar src={user.image} initials={initials(user.name, user.email)} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="break-all">
            {name && <span className="block font-bold text-foreground">{name}</span>}
            {user.email}
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="danger" onClick={() => void signOut()}>
          <LogOut aria-hidden="true" />
          Se déconnecter
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
