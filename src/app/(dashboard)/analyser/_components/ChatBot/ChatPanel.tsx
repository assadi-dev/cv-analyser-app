"use client"

import { useEffect, useRef, useState } from "react"
import { Maximize2, MessageCircle, Send, X } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/Card"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from "@/components/ui/input-group"
import { useModal } from "@/hooks/useModal"
import type { Recommendation } from "@/types"
import { useChatContext } from "../../_hooks/useChatContext"
import { useChatDictation } from "../../_hooks/useChatDictation"
import { useChatMessage } from "../../_hooks/useChatMessage"
import { useChatPanel } from "../../_hooks/useChatPanel"
import type { AnalyseResult } from "../../_types"
import { ChatContextModal } from "../modals/ChatContextModal"
import { ChatContextButton } from "./ChatContextButton"
import { ChatDictationButton } from "./ChatDictationButton"
import { ChatDictationWaveform } from "./ChatDictationWaveform"
import { ChatSuggestions } from "./ChatSuggestions"
import { ChatEmpty, ChatThread } from "./ChatThread"

interface ChatPanelProps {
    result: AnalyseResult | null
    recommendations: Recommendation[]
}

export function ChatPanel(_props: ChatPanelProps) {

    const { close } = useChatPanel()
    const { sendMessage, messages, isPending, isEnabled, reasoning, isReasoning } = useChatMessage()
    const [draft, setDraft] = useState("")
    const formRef = useRef<HTMLFormElement>(null)
    const panelRef = useRef<HTMLDivElement>(null)

    // On a phone or a tablet the panel opens below the results, out of sight.
    useEffect(() => {
        if (window.matchMedia?.("(width < 64rem)").matches) panelRef.current?.scrollIntoView({ block: "start" })
    }, [])

    const dictation = useChatDictation({ draft, onDraftChange: setDraft, enabled: isEnabled })

    const chatContext = useChatContext()
    const contextModal = useModal()

    function openContext() {
        contextModal.open()
        // The figure follows compaction, which finishes after the reply that
        // started it: opening the details asks again rather than show the one
        // from the end of the last answer.
        void chatContext.refetch()
    }

    const canSend = isEnabled && !isPending
    const canSubmit = canSend && draft.trim().length > 0

    function ask(question: string) {
        if (!canSend) return
        // Whatever the microphone still had to say belongs to a question that is
        // gone: it would refill the field right after it was cleared.
        dictation.cancel()
        sendMessage(question.trim())
    }

    function onSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault()
        if (!canSubmit) return

        ask(draft)
        setDraft("")
    }

    // The card owns the width (18vw of content + its 2.5rem of padding) and
    // everything inside fills it. With the width on the message area alone, the
    // card sized itself on the suggestions row — all five on one line — and grew
    // far wider than the thread it holds.
    return (
        <>
        <Card ref={panelRef} className="flex h-[calc(100dvh-7rem)] w-full flex-col justify-between lg:sticky lg:top-20 lg:w-[calc(18vw+2.5rem)] lg:shrink-0">
            <CardHeader
                icon={<MessageCircle size={15} className="text-[var(--color-primary)]" />}
                title="Assistant IA"
                subtitle={isEnabled ? "À propos de votre analyse" : "Analyse requise"}
                action={
                    <div className="flex gap-4">

                        <Button variant="ghost" size="icon-xs" onClick={close} aria-label="Agrandir">
                            <Maximize2 />
                        </Button>

                        <Button variant="ghost" size="icon-xs" onClick={close} aria-label="Fermer la discussion">
                            <X />
                        </Button>


                    </div>
                }
            />

            <CardContent className="w-full min-w-0 overflow-hidden py-3 relative  flex flex-col gap-4 flex-1" >
                {messages.length > 0 ? <ChatThread messages={messages} isThinking={isPending} reasoning={reasoning} isReasoning={isReasoning} /> : <ChatEmpty />}
            </CardContent>
            <CardFooter className="flex-col gap-2 border-0">
                <ChatSuggestions onSelect={ask} disabled={!canSend} />

                <form ref={formRef} onSubmit={onSubmit} className="w-full">

                    <InputGroup className="py-1.5">

                        <InputGroupTextarea
                            name="input"
                            value={draft}
                            onChange={(event) => {
                                dictation.cancelOnEdit()
                                setDraft(event.target.value)
                            }}
                            disabled={!isEnabled}
                            aria-label="Votre question"
                            placeholder={isEnabled ? "Posez une question..." : "Lancez une analyse pour discuter"}
                            onKeyDown={(event) => {
                                // Enter sends, Shift+Enter adds a line. Not while an
                                // IME is composing: Enter then confirms the word.
                                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                                    event.preventDefault()
                                    formRef.current?.requestSubmit()
                                }
                            }}
                        />
                        <InputGroupAddon align="block-end" className="py-1.5" >

                            <div className="ml-auto flex items-center gap-2">
                                <ChatContextButton
                                    context={chatContext.context}
                                    isLoading={chatContext.isLoading}
                                    onClick={openContext}
                                />
                                {dictation.listening && <ChatDictationWaveform speaking={dictation.speaking} />}
                                {dictation.supported && (
                                    <ChatDictationButton
                                        listening={dictation.listening}
                                        onToggle={dictation.toggleDictation}
                                        disabled={!isEnabled}
                                    />
                                )}
                                <InputGroupButton type="submit" variant="primary" size="icon-sm" disabled={!canSubmit}>
                                    <Send />
                                    <span className="sr-only">Envoyer</span>
                                </InputGroupButton>
                            </div>
                        </InputGroupAddon>

                    </InputGroup>
                </form>
            </CardFooter>
        </Card>

        {/* Outside the card's input group: its addon focuses the field on any click inside it. */}
        <ChatContextModal
            isOpen={contextModal.isOpen}
            onClose={contextModal.close}
            context={chatContext.context}
            isLoading={chatContext.isLoading}
            isError={chatContext.isError}
        />
        </>
    )
}
