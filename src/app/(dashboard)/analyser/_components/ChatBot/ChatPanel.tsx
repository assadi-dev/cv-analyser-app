"use client"

import { useRef, useState } from "react"
import { Maximize2, MessageCircle, Send, X } from "lucide-react"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/Card"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from "@/components/ui/input-group"
import { MessageScrollerProvider } from "@/components/ui/message-scroller"
import type { Recommendation } from "@/types"
import { useChatMessage } from "../../_hooks/useChatMessage"
import { useChatPanel } from "../../_hooks/useChatPanel"
import type { AnalyseResult } from "../../_types"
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

    const canSend = isEnabled && !isPending
    const canSubmit = canSend && draft.trim().length > 0

    function ask(question: string) {
        if (!canSend) return
        sendMessage(question.trim())
    }

    function onSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault()
        if (!canSubmit) return

        ask(draft)
        setDraft("")
    }

    return (
        <MessageScrollerProvider>
            {/*
              * The card owns the width (18vw of content + its 2.5rem of padding) and
              * everything inside fills it. With the width on the message area alone,
              * the card sized itself on the suggestions row — all five on one line —
              * and grew far wider than the thread it holds.
              */}
            <Card className="flex flex-col h-full justify-between w-full lg:w-[calc(18vw+2.5rem)]">
                <CardHeader
                    icon={<MessageCircle size={15} className="text-[var(--color-primary)]" />}
                    title="Assistant IA"
                    subtitle={isEnabled ? "À propos de votre analyse" : "Analyse requise"}
                    action={
                        <div className="flex gap-4">

                            <button type="button" className="pointer-cursor p-2 hover:bg-[var(--color-surface-muted)] transition-colors rounded-full" onClick={close} aria-label="Agrandir">
                                <Maximize2 size={14} />
                            </button>

                            <button type="button" className="pointer-cursor p-2 hover:bg-[var(--color-surface-muted)] transition-colors rounded-full" onClick={close} aria-label="Fermer la discussion">
                                <X size={14} />
                            </button>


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
                                onChange={(event) => setDraft(event.target.value)}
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

                                <InputGroupButton type="submit" variant="primary" size="sm" disabled={!canSubmit} className="ml-auto rounded-full p-1.5! size-6.5">
                                    <Send className="size-5" />
                                    <span className="sr-only">Envoyer</span>
                                </InputGroupButton>
                            </InputGroupAddon>

                        </InputGroup>
                    </form>
                </CardFooter>
            </Card>
        </MessageScrollerProvider>
    )
}
