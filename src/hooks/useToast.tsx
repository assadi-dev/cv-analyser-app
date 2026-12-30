"use client"

import { toast } from "sonner"
import { ToastActions } from "@/components/ui/toast-actions"

export interface ToastOptions {
  /** A second toast with the same id takes the place of the first. */
  id?: string
  /** The toast stays once pressed: the result takes its place, under the same id. */
  action?: { label: string; onClick: () => void }
  /** In ms. `Infinity` keeps it until the user answers, and gives it a close button. */
  duration?: number
}

let count = 0

// Every key is given each time: a toast that takes the place of another would keep its button.
function toOptions(description?: string, { id = `toast-${++count}`, action, duration }: ToastOptions = {}) {
  const onClose = duration === Infinity ? () => toast.dismiss(id) : undefined
  return {
    id,
    description,
    action: action || onClose ? <ToastActions action={action} onClose={onClose} /> : undefined,
    duration,
  }
}

export function useToast() {
  return {
    success: (message: string, description?: string, options?: ToastOptions) =>
      toast.success(message, toOptions(description, options)),

    error: (message: string, description?: string, options?: ToastOptions) =>
      toast.error(message, toOptions(description, options)),

    info: (message: string, description?: string, options?: ToastOptions) =>
      toast.info(message, toOptions(description, options)),

    warning: (message: string, description?: string, options?: ToastOptions) =>
      toast.warning(message, toOptions(description, options)),

    loading: (message: string) =>
      toast.loading(message),

    dismiss: (id?: string | number) =>
      toast.dismiss(id),
  }
}
