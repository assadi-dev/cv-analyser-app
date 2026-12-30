import { Check, Copy, SendHorizontal } from "lucide-react"
import { Badge } from "@/components/ui/Badge"
import { cn } from "@/lib/utils"
import { bottomOf, boxOf } from "../../../_lib/anchors"
import { EXAMPLE } from "../../../_lib/example"
import { CHAT_TIMES as AT, chatAt, EASE, grow, mix, press, progress } from "../../../_lib/example-timeline"
import { ExampleScore } from "../ExampleScore"
import { ReliefFace } from "../ReliefFace"
import { SceneLayer, type SceneProps } from "../SceneLayer"

const BUBBLE = "w-fit max-w-[84%] rounded-xl px-3 py-2"

/** The space under the last message, and inside a bubble. */
const THREAD_PADDING = 16
const BUBBLE_PADDING = 8

const DOTS = { width: 56, height: 40 }

/** One question, and the thread that follows its answer down, as the real one does. */
export function ChatScene({ time, anchors }: SceneProps) {
  const { question, answer, line, added, welcome } = EXAMPLE.chat
  const { draft, written } = chatAt(time, question, answer)
  const box = (name: string) => boxOf(anchors, `chat-${name}`)

  const viewport = box("viewport")
  const reply = box("reply")
  const bottom = grow(time, [
    { at: 0, value: bottomOf(box("welcome")) },
    { at: AT.question, value: bottomOf(box("question")) },
    { at: AT.thinking, value: reply.y + DOTS.height },
    { at: AT.answer + 0.35, value: bottomOf(box("text")) + BUBBLE_PADDING },
    { at: AT.line, value: bottomOf(box("line")) + BUBBLE_PADDING },
    { at: AT.actions, value: bottomOf(reply) },
  ])
  const scrolled = Math.max(0, bottom + THREAD_PADDING - bottomOf(viewport))

  const isAdded = progress(time, AT.add + 0.3, AT.add + 0.5)
  const add = box("add")
  const copy = box("copy")
  // On a narrow card the second button is under the first: it stays there.
  const gap = copy.y === add.y ? add.width - box("added").width : 0

  return (
    <SceneLayer id="chat" time={time}>
      <div className="flex items-center justify-between gap-4 px-6 pb-2">
        <p className="font-heading text-2xl leading-snug font-bold">Parlons de votre CV</p>
        <ExampleScore anchor="score-chat" className="invisible text-[1.75rem] leading-none">{EXAMPLE.score}</ExampleScore>
      </div>
      <div className="border-t" />
      <div
        data-anchor="chat-viewport"
        className={cn("relative min-h-0 flex-1 overflow-hidden px-6", scrolled > 0 && "mask-t-from-[calc(100%-1.25rem)]")}
      >
        <div className="flex flex-col gap-4 pt-4" style={{ transform: `translateY(${-scrolled}px)` }}>
          <p data-anchor="chat-welcome" className={cn(BUBBLE, "bg-muted")}>{welcome}</p>
          <p
            data-anchor="chat-question"
            className={cn(BUBBLE, "self-end bg-primary text-primary-foreground")}
            style={{
              opacity: progress(time, AT.question, AT.question + 0.2),
              transform: `translateY(${mix(20, 0, progress(time, AT.question, AT.question + 0.3))}px)`,
            }}
          >
            {question}
          </p>
          <div data-anchor="chat-reply" className={cn(BUBBLE, "relative")} style={{ opacity: progress(time, AT.thinking, AT.thinking + 0.2) }}>
            <span
              className="absolute top-0 left-0 rounded-xl bg-muted"
              style={{
                width: mix(DOTS.width, reply.width, progress(time, AT.answer - 0.1, AT.answer + 0.15)),
                height: Math.max(DOTS.height, bottom - reply.y),
              }}
            />
            <span className="absolute top-4 left-4 flex gap-1" style={{ opacity: 1 - progress(time, AT.answer - 0.15, AT.answer) }}>
              {[0, 1, 2].map((dot) => (
                <span
                  key={dot}
                  className="size-2 rounded-full bg-muted-foreground"
                  style={{ opacity: 0.35 + 0.65 * Math.sin((time * 1.4 - dot * 0.18) * Math.PI) ** 2 }}
                />
              ))}
            </span>
            <p data-anchor="chat-text" className="relative">
              {answer.slice(0, written)}
              {/* It already takes its room: the lines never break anew. */}
              <span className="invisible">{answer.slice(written)}</span>
            </p>
            <p
              data-anchor="chat-line"
              className="relative mt-2.5 rounded-lg border bg-card p-3 font-bold"
              style={{ opacity: progress(time, AT.line + 0.05, AT.line + 0.35) }}
            >
              {line}
            </p>
            <div className="relative mt-3 mb-1.5 flex flex-wrap gap-3" style={{ opacity: progress(time, AT.actions + 0.05, AT.actions + 0.3) }}>
              <span className="relative flex items-center">
                <ReliefFace anchor="chat-add" size="sm" pressed={press(time, AT.add)} style={{ opacity: 1 - isAdded }}>
                  <Check />
                  C&apos;est ajouté à mon CV
                </ReliefFace>
                <span
                  data-anchor="chat-added"
                  className="absolute left-0"
                  style={{ opacity: isAdded, transform: `scale(${mix(0.8, 1, progress(time, AT.add + 0.3, AT.add + 0.6, EASE.pop))})` }}
                >
                  <Badge variant="purple">
                    <Check className="size-3.5" strokeWidth={3} />
                    {added}
                  </Badge>
                </span>
              </span>
              <ReliefFace
                anchor="chat-copy"
                size="sm"
                variant="outline"
                style={{ transform: `translateX(${-gap * progress(time, AT.add + 0.3, AT.add + 0.65, EASE.inOut)}px)` }}
              >
                <Copy />
                Copier la ligne
              </ReliefFace>
            </div>
          </div>
        </div>
      </div>
      <div className="border-t px-6 pt-2.5 pb-3">
        <div className="flex h-11.5 items-center justify-between rounded-[15px] border-2 border-input bg-card pr-1.5 pl-3.5">
          <span className={cn(!draft && "text-muted-foreground")}>{draft || "Posez une question"}</span>
          <ReliefFace size="sm" pressed={press(time, AT.send)} className="h-8 rounded-[11px] px-3 [--tranche:2px] doigt:h-8">
            <SendHorizontal />
            Envoyer
          </ReliefFace>
        </div>
      </div>
    </SceneLayer>
  )
}
