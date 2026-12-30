import { focusVisible } from "@/lib/focus"

/**
 * Into the conversation: the question field, ready to type in. Under the finger,
 * the title instead: the keyboard would come up over the messages.
 */
export const focusConversation = () =>
  focusVisible(window.matchMedia?.("(pointer: coarse)").matches ? "[data-chat-title]" : "#question")
