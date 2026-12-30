"use client"

import { useModal } from "@/hooks/useModal"
import { useChatContext } from "../../_hooks/useChatContext"
import { memoryLabel } from "../../_lib/chat-context"
import { ChatContextModal } from "../modals/ChatContextModal"

/** How full the memory of the conversation is. The details are one click away. */
export function ChatMemory() {
  const { context, isLoading, isError, refetch } = useChatContext()
  const modal = useModal()

  function open() {
    modal.open()
    // It also moves after an answer, when old messages are summed up.
    void refetch()
  }

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={open}
        className="relative zone-tactile min-w-0 cursor-pointer truncate rounded-md text-xs font-normal underline-offset-4 hover:text-foreground hover:underline"
      >
        {memoryLabel(context)}
      </button>
      <ChatContextModal isOpen={modal.isOpen} onClose={modal.close} context={context} isLoading={isLoading} isError={isError} />
    </>
  )
}
