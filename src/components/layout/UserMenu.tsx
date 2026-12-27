"use client"

import { LogOut } from "lucide-react"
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
import { getInitials } from "@/lib/utils"

export interface UserMenuProps {
  user: { name?: string | null; email: string; image?: string | null }
}

export function UserMenu({ user }: UserMenuProps) {
  const signOut = useSignOut()
  const name = user.name ?? user.email

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        // The name is hidden on a phone: the initials alone would say nothing.
        aria-label={`Menu de ${name}`}
        className="flex cursor-pointer items-center gap-2.5 rounded-full py-1 pr-1 pl-1 transition-colors hover:bg-muted sm:pr-3"
      >
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gradient-primary-diagonal">
          {user.image ? (
            <img src={user.image} alt="" className="size-full rounded-full object-cover" />
          ) : (
            <span className="text-[13px] font-bold text-white">{getInitials(name)}</span>
          )}
        </span>
        <span className="hidden text-[13px] font-semibold text-text-primary sm:block">{name}</span>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="min-w-[220px]">
        <DropdownMenuGroup>
          <DropdownMenuLabel>
            <span className="block truncate font-semibold text-text-primary">{user.name ?? "Utilisateur"}</span>
            <span className="block truncate">{user.email}</span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="danger" onClick={signOut}>
            <LogOut aria-hidden="true" />
            Déconnexion
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
