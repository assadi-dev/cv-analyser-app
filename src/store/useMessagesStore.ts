import { create } from "zustand"
import type { ChatMessageItem } from "@/app/(dashboard)/analyser/_types"

interface MessagesStore {
  /** null, not "": the API refuses an empty id, and takes a missing one. */
  conversation_id: string | null
  messages: ChatMessageItem[]
  setConversationId: (id: string) => void
  addMessage: (message: ChatMessageItem) => void
  setMessages: (messages: ChatMessageItem[]) => void
  /** Forgets the whole thread, for a new analysis. */
  reset: () => void
}

export const useMessagesStore = create<MessagesStore>((set) => ({
  conversation_id: null,
  messages: [],
  setConversationId: (conversation_id) => set({ conversation_id }),
  addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
  setMessages: (messages) => set({ messages: [...messages] }),
  reset: () => set({ conversation_id: null, messages: [] }),
}))
