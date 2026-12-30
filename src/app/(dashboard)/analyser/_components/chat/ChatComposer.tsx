"use client"

import { useRef, type FormEvent, type KeyboardEvent } from "react"
import { SendHorizontal, Square } from "lucide-react"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from "@/components/ui/input-group"
import { useChatDictation } from "../../_hooks/useChatDictation"
import { ChatDictationButton } from "./ChatDictationButton"
import { ChatDictationWaveform } from "./ChatDictationWaveform"
import { ChatMemory } from "./ChatMemory"
import { ChatSuggestions } from "./ChatSuggestions"

interface ChatComposerProps {
  question: string
  onQuestionChange: (question: string) => void
  onSend: (question: string) => void
  suggestions: string[]
  /** An answer is on its way, or the conversation is not there yet: typing is fine, sending is not. */
  isBusy: boolean
  /** An answer is on its way: it can be stopped. */
  isAnswering: boolean
  isStopping: boolean
  onStop: () => void
}

export function ChatComposer({
  question,
  onQuestionChange,
  onSend,
  suggestions,
  isBusy,
  isAnswering,
  isStopping,
  onStop,
}: ChatComposerProps) {
  const formRef = useRef<HTMLFormElement>(null)
  const dictation = useChatDictation({ draft: question, onDraftChange: onQuestionChange, enabled: true })
  const canSend = !isBusy && question.trim().length > 0

  function send(asked: string) {
    // What the microphone still has to say is about a question already gone.
    dictation.cancel()
    onSend(asked)
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!canSend) return
    send(question.trim())
    onQuestionChange("")
  }

  function sendOnEnter(event: KeyboardEvent) {
    // Shift+Enter adds a line. While an IME is composing, Enter confirms the word.
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return
    event.preventDefault()
    formRef.current?.requestSubmit()
  }

  return (
    <div className="flex flex-col gap-2 border-t p-4">
      <ChatSuggestions suggestions={suggestions} onSelect={send} disabled={isBusy} />
      <form ref={formRef} onSubmit={submit}>
        <InputGroup className="rounded-[18px]">
          <label htmlFor="question" className="sr-only">Votre question</label>
          <InputGroupTextarea
            id="question"
            name="question"
            rows={1}
            className="field-sizing-content max-h-32 min-h-11 w-full"
            placeholder="Posez une question"
            value={question}
            onChange={(event) => {
              dictation.cancelOnEdit()
              onQuestionChange(event.target.value)
            }}
            onKeyDown={sendOnEnter}
          />
          <InputGroupAddon align="block-end" className="gap-2.5">
            <ChatMemory />
            <div className="ml-auto flex shrink-0 items-center gap-2.5">
              {dictation.listening && <ChatDictationWaveform speaking={dictation.speaking} />}
              {dictation.supported && (
                <ChatDictationButton listening={dictation.listening} onToggle={dictation.toggleDictation} />
              )}
              {isAnswering ? (
                // Keyed: a button turned into another would submit on the click that stops.
                <InputGroupButton
                  key="stop"
                  variant="primary"
                  size="sm"
                  disabled={isStopping}
                  // Not on the second half of a double click on Envoyer.
                  onClick={(event) => event.detail < 2 && onStop()}
                >
                  <Square aria-hidden="true" />
                  Arrêter
                </InputGroupButton>
              ) : (
                // Not disabled when the field is empty: greyed out, it looks broken.
                <InputGroupButton key="send" type="submit" variant="primary" size="sm" disabled={isBusy}>
                  <SendHorizontal aria-hidden="true" />
                  Envoyer
                </InputGroupButton>
              )}
            </div>
          </InputGroupAddon>
        </InputGroup>
      </form>
    </div>
  )
}
