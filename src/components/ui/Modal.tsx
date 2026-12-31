"use client"

import { use, useRef, type ReactNode } from "react"
import { AlertDialog } from "@base-ui/react/alert-dialog"
import { Dialog } from "@base-ui/react/dialog"
import { X } from "lucide-react"

import { ModalExitContext } from "@/components/motion/ModalPresence"
import { Button } from "@/components/ui/Button"
import { cn } from "@/lib/utils"

interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  /** Under the title, and read out with it when the modal opens. */
  description?: ReactNode
  /** The progress through the steps: it stays in place while the content scrolls. */
  steps?: ReactNode
  icon?: ReactNode
  children: ReactNode
  footer?: ReactNode
  size?: "md" | "lg" | "xl"
  className?: string
  /**
   * Neither a click beside the modal nor Escape closes it, so a stray gesture
   * cannot discard what the user is filling in. The close button and the footer
   * actions still do. "outside": Escape too, for a modal that asks first.
   */
  locked?: boolean | "outside"
  /**
   * A question the user has to answer (role `alertdialog`): a click beside it
   * does nothing, Escape means "no".
   */
  alert?: boolean
  /** Where the focus goes on closing, when what opened the modal may be gone. */
  finalFocus?: Dialog.Popup.Props["finalFocus"]
}

const SIZES = {
  md: "max-w-[560px]",
  lg: "max-w-[860px]",
  xl: "max-w-[1100px]",
}

const FIRST_FIELD =
  "input:not([type=hidden], [type=file], [tabindex='-1'], :disabled), textarea:not(:disabled), [role=combobox]:not(:disabled)"
// Tiles to choose from, when there is no field yet.
const FIRST_CHOICE = "button[aria-pressed]:not(:disabled)"

export function Modal({
  open,
  onClose,
  title,
  description,
  steps,
  icon,
  children,
  footer,
  size = "lg",
  className,
  locked = false,
  alert = false,
  finalFocus,
}: ModalProps) {
  const bodyRef = useRef<HTMLDivElement>(null)
  const footerRef = useRef<HTMLDivElement>(null)
  const exit = use(ModalExitContext)
  // Both share the same parts: only the root, hence the role, differs.
  const Root = alert ? AlertDialog.Root : Dialog.Root

  function handleOpenChange(next: boolean, details: Dialog.Root.ChangeEventDetails) {
    if (next) return
    const isStray = details.reason !== "close-press"
    // The toasts live outside the modal: dismissing one is not leaving it.
    const isToast = details.event.target instanceof Element && details.event.target.closest("[data-sonner-toaster]")
    const isLocked = locked === "outside" ? details.reason !== "escape-key" : locked
    if (isStray && (isLocked || isToast)) {
      details.cancel()
      return
    }
    onClose()
  }

  return (
    <Root
      open={open && !exit?.isLeaving}
      onOpenChange={handleOpenChange}
      onOpenChangeComplete={(isOpen) => {
        if (!isOpen) exit?.onLeft()
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop
          data-slot="modal-backdrop"
          className="fixed inset-0 isolate z-50 bg-foreground/20 backdrop-blur-xs duration-moyen data-closed:pointer-events-none data-closed:duration-bref data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0"
        />
        <Dialog.Popup
          data-slot="modal"
          // The first field, else the first answer ("Annuler" comes first, so a
          // reflex Enter never deletes anything). Not under the finger: it would
          // raise the keyboard over the modal.
          initialFocus={(openType) =>
            openType === "touch" ||
            (bodyRef.current?.querySelector<HTMLElement>(FIRST_FIELD) ??
              bodyRef.current?.querySelector<HTMLElement>(FIRST_CHOICE) ??
              footerRef.current?.querySelector<HTMLElement>("button:not(:disabled)") ??
              true)
          }
          finalFocus={finalFocus}
          className={cn(
            "fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl bg-popover text-popover-foreground shadow-[var(--shadow-modal)] ring-1 ring-foreground/10 outline-none duration-moyen ease-douce data-closed:pointer-events-none data-closed:duration-bref data-closed:ease-in",
            "data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-open:slide-in-from-bottom-2.5 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
            SIZES[size],
            className,
          )}
        >
          <div className={cn("flex shrink-0 items-center gap-3 px-6 py-3", description && "items-start max-sm:px-5", !steps && "border-b")}>
            {icon && (
              <div
                aria-hidden="true"
                className="flex size-9 shrink-0 items-center justify-center rounded-[11px] bg-secondary has-[>.text-danger-text]:bg-danger-light"
              >
                {icon}
              </div>
            )}
            <div className="min-w-0">
              <Dialog.Title className={cn("text-lg leading-tight font-bold text-foreground", description && "text-2xl wrap-anywhere")}>{title}</Dialog.Title>
              {description && <Dialog.Description className="text-pretty text-muted-foreground">{description}</Dialog.Description>}
            </div>
            <Dialog.Close
              render={<Button variant="ghost" size="icon-sm" className="ml-auto" />}
              aria-label="Fermer"
            >
              <X />
            </Dialog.Close>
          </div>

          {steps}

          <div ref={bodyRef} className="min-h-0 flex-1 overflow-y-auto">
            {children}
          </div>

          {footer && (
            <div ref={footerRef} className="flex shrink-0 flex-wrap items-center gap-3 border-t px-6 pt-3 pb-4 max-sm:gap-2 max-sm:px-5">
              {footer}
            </div>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Root>
  )
}

/** The sentence a screen reader reads out with the title when the modal opens. */
export function ModalDescription({ className, ...props }: Omit<Dialog.Description.Props, "className"> & { className?: string }) {
  return <Dialog.Description className={cn("text-[15px] text-neutral-text", className)} {...props} />
}
