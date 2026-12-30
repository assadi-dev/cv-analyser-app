import { X } from "lucide-react"
import { Button } from "@/components/ui/Button"

interface ToastActionsProps {
  action?: { label: string; onClick: () => void }
  /** For a toast that stays until it is answered. */
  onClose?: () => void
}

/** The answers to a toast, on its right. */
export function ToastActions({ action, onClose }: ToastActionsProps) {
  return (
    <div className="ml-auto flex shrink-0 items-center gap-2">
      {action && (
        <Button variant="outline" size="sm" onClick={action.onClick}>{action.label}</Button>
      )}
      {onClose && (
        <Button variant="ghost" size="icon-sm" aria-label="Fermer le message" onClick={onClose}>
          <X aria-hidden="true" />
        </Button>
      )}
    </div>
  )
}
