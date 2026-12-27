import { Trash2 } from "lucide-react"
import { Modal, ModalDescription } from "@/components/ui/Modal"
import { Button } from "@/components/ui/Button"

interface DeleteConfirmModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  isPending?: boolean
}

export function DeleteConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  isPending,
}: DeleteConfirmModalProps) {
  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      title="Supprimer la candidature"
      icon={<Trash2 size={18} className="text-danger-text" />}
      size="md"
      alert
      locked={isPending}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={isPending}>
            Annuler
          </Button>
          <Button variant="danger" onClick={onConfirm} loading={isPending}>
            Supprimer
          </Button>
        </>
      }
    >
      <div className="px-6 py-5">
        <ModalDescription>
          Cette action est irréversible. La candidature sera définitivement supprimée.
        </ModalDescription>
      </div>
    </Modal>
  )
}
