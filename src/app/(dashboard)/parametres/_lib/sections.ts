import { Briefcase, CircleUserRound, Cpu, FileText, Info, Sparkles, User, type LucideIcon } from "lucide-react"
import type { SettingsSectionId } from "../_types"

export const SETTINGS_SECTIONS: { id: SettingsSectionId; label: string; icon: LucideIcon }[] = [
  { id: "profile", label: "Profil", icon: User },
  { id: "cvs", label: "CV", icon: FileText },
  { id: "ai", label: "IA", icon: Cpu },
  { id: "applications", label: "Candidatures", icon: Briefcase },
  { id: "effects", label: "Effets", icon: Sparkles },
  { id: "account", label: "Compte", icon: CircleUserRound },
  { id: "about", label: "À propos", icon: Info },
]
