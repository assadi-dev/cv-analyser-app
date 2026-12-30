import { create } from "zustand"
import type { ChatMessageItem } from "@/app/(dashboard)/analyser/_types"

interface MessagesStore {
  /** null, not "": the API refuses an empty id, and takes a missing one. */
  conversation_id: string | null
  messages: ChatMessageItem[]
  setConversationId: (id: string) => void
  addMessage: (message: ChatMessageItem) => void
  setMessages: (messages: ChatMessageItem[]) => void
  /** The answer to this question was stopped before anything of it came. */
  cancelMessage: (id: string) => void
  /** Asks a question again: what was stopped of its answer goes, and its mark too. */
  reopen: (questionId: string) => void
  /** Forgets the whole thread, for a new analysis. */
  reset: () => void
}

export const useMessagesStore = create<MessagesStore>((set) => ({
  conversation_id: null,
  messages: [],
  setConversationId: (conversation_id) => set({ conversation_id }),
  addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
  setMessages: (messages) => set({ messages: [...messages] }),
  cancelMessage: (id) =>
    set((state) => ({
      messages: state.messages.map((message) => (message.id === id ? { ...message, isCancelled: true } : message)),
    })),
  reopen: (questionId) =>
    set((state) => ({
      messages: state.messages
        .slice(0, state.messages.findIndex(({ id }) => id === questionId) + 1)
        .map((message) => (message.id === questionId ? { ...message, isCancelled: false } : message)),
    })),
  reset: () => set({ conversation_id: null, messages: [] }),
}))
