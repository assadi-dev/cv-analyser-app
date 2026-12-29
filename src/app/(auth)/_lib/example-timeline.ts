import { Easing, interpolate } from "remotion"

/** Everything the animation shows is worked out from the time, in seconds: a paused frame is a still picture. */

export const FPS = 30

export const SCENES = [
  { id: "prepare", label: "Préparer", from: 0, to: 3 },
  { id: "analysis", label: "Analyse", from: 3, to: 6.5 },
  { id: "result", label: "Résultat", from: 6.5, to: 11.5 },
  { id: "chat", label: "Chat", from: 11.5, to: 18.5 },
  { id: "board", label: "Candidatures", from: 18.5, to: 26.5 },
  { id: "dashboard", label: "Dashboard", from: 26.5, to: 31 },
] as const

export type SceneId = (typeof SCENES)[number]["id"]

export const DURATION = 31

/** On the result, just as the still card shows it: nothing jumps when the animation takes its place. */
export const START = 9

export const toFrame = (seconds: number) => Math.round(seconds * FPS)

export const EASE = {
  out: Easing.out(Easing.cubic),
  inOut: Easing.inOut(Easing.cubic),
  /** Goes a little too far, then settles. */
  pop: Easing.out(Easing.back(1.7)),
  linear: Easing.linear,
}

/** From 0 to 1 between two moments, and still outside of them. */
export function progress(time: number, from: number, to: number, easing = EASE.out): number {
  return interpolate(time, [from, to], [0, 1], { easing, extrapolateLeft: "clamp", extrapolateRight: "clamp" })
}

export const mix = (from: number, to: number, ratio: number) => from + (to - from) * ratio

export function sceneAt(time: number): SceneId {
  return (SCENES.findLast(({ from }) => time >= from) ?? SCENES[0]).id
}

/** Seconds since a scene began: its own moments do not change when another one gets longer. */
export function sceneTime(time: number, id: SceneId): number {
  return time - SCENES.find((scene) => scene.id === id)!.from
}

/** One scene is gone before the next one comes: their texts never overlap. */
export function sceneOpacity(time: number, id: SceneId): number {
  const { from, to } = SCENES.find((scene) => scene.id === id)!
  return progress(time, from + 0.1, from + 0.4) * (1 - progress(time, to - 0.2, to - 0.02))
}

/** How far down a button is, from 0 to 1, when it is pressed at `at`. */
export function press(time: number, at: number): number {
  return progress(time, at, at + 0.12) * (1 - progress(time, at + 0.24, at + 0.38))
}

/** A height that grows in stages, each one reaching `value` from its own moment. */
export interface Stage {
  at: number
  value: number
}

export function grow(time: number, stages: Stage[]): number {
  return stages.reduce((height, { at, value }, index) => {
    const previous = stages[index - 1]?.value
    return previous === undefined ? value : height + (value - previous) * progress(time, at, at + 0.35)
  }, 0)
}

/** When each step of the analysis ends. */
const STEP_ENDS = [3.8, 4.55, 5.3, 5.95]

export function analysisAt(time: number) {
  return {
    /** How many steps are over. */
    done: STEP_ENDS.filter((end) => time >= end).length,
    percent: 25 * STEP_ENDS.reduce((sum, end) => sum + progress(time, end, end + 0.35), 0),
    /** The size of each check, as it pops. */
    checks: STEP_ENDS.map((end) => progress(time, end, end + 0.3, EASE.pop)),
  }
}

/** When each demand of the offer shows up: those found in the CV during the analysis, the others with the result. */
const DEMAND_TIMES = [4, 4.3, 4.8, 5.1, 5.6, 7.5, 7.65, 7.8]

/** The fifth one changes line: it leaves once the way is clear. */
const DEMAND_FLIGHTS = [6.5, 6.55, 6.6, 6.65, 6.9]

export function demandAt(time: number, index: number) {
  const shown = DEMAND_TIMES[index]!
  const flight = DEMAND_FLIGHTS[index]
  return {
    opacity: progress(time, shown, shown + 0.15) * (1 - progress(time, 11.3, 11.48)),
    scale: mix(0.8, 1, progress(time, shown, shown + 0.35, EASE.pop)),
    /** From the foot of the analysis, 0, to its place in the result, 1. */
    flight: flight === undefined ? 1 : progress(time, flight, flight + 0.55, EASE.inOut),
  }
}

/** While the card of the board shows the score itself. */
const SCORE_ON_CARD = { from: 19.1, to: 26.3 }

export function scoreAt(time: number, score: number) {
  return {
    value: Math.round(score * progress(time, 6.9, 8.1)),
    opacity: progress(time, 6.8, 7) * (1 - progress(time, DURATION - 0.2, DURATION - 0.02)),
    /** On its way. In the board, the card carries its own score. */
    isFlying: time < SCORE_ON_CARD.from || time >= SCORE_ON_CARD.to,
    /** The board and the dashboard give the score without its sign. */
    signOpacity: 1 - progress(time, 18.3, 18.5),
    toChat: progress(time, 11.5, 12.1, EASE.inOut),
    toBoard: progress(time, 18.5, SCORE_ON_CARD.from, EASE.inOut),
    toDashboard: progress(time, 26.5, 27.1, EASE.inOut),
  }
}

/** The card goes from "Envoyée" to "Entretien", then from there to "Acceptée". */
export const BOARD_TIMES = {
  pointer: 19.2,
  toInterview: { grab: 19.8, move: 19.95, over: 20.5, drop: 21.1 },
  toAccepted: { grab: 22.2, move: 22.35, over: 22.95, drop: 23.6 },
  pointerGone: 24.2,
}

type Move = (typeof BOARD_TIMES)["toInterview"]

function moveAt(time: number, { grab, move, over, drop }: Move) {
  return {
    isDragged: time >= grab && time < drop,
    isOver: time >= over && time < drop,
    isDropped: time >= drop,
    /** From the place it leaves, 0, to the one it gets, 1. */
    moved: progress(time, move, drop, EASE.inOut),
    /** Held above the board: tilted, with a shadow. */
    lifted: progress(time, grab, grab + 0.2) * (1 - progress(time, drop, drop + 0.25)),
    /** The other cards close the gap, or make room. */
    settled: progress(time, drop, drop + 0.35, EASE.inOut),
    confettiAge: time - drop - 0.05,
  }
}

export function boardAt(time: number) {
  const { pointer, toInterview, toAccepted, pointerGone } = BOARD_TIMES
  return {
    toInterview: moveAt(time, toInterview),
    toAccepted: moveAt(time, toAccepted),
    /** When the board is wider than the card, it scrolls along with the second move. */
    panned: progress(time, toAccepted.move, toAccepted.drop - 0.2, EASE.inOut),
    pointer: {
      reach: progress(time, pointer, toInterview.grab - 0.05, EASE.inOut),
      opacity: progress(time, pointer, pointer + 0.2) * (1 - progress(time, pointerGone - 0.25, pointerGone)),
    },
  }
}

export const CHAT_TIMES = { type: 12.2, send: 13.15, question: 13.3, thinking: 13.65, answer: 14.2, line: 15, actions: 15.4, add: 16.7 }

export function chatAt(time: number, question: string, answer: string) {
  const { type, question: sent, answer: answered } = CHAT_TIMES
  const typed = Math.round(question.length * progress(time, type, type + 0.8, EASE.linear))
  return {
    /** What the field holds: nothing before the first letter, nor once the question is gone. */
    draft: time < sent ? question.slice(0, typed) : "",
    /** How many letters of the answer are written. */
    written: Math.round(answer.length * progress(time, answered, answered + 0.8, EASE.linear)),
  }
}

/** The curve, drawn up to a moment. Percentages of the drawing area, as in the dashboard. */
export function curveAt(ratio: number, scores: readonly number[]) {
  const points = scores.map((score, index) => ({ x: (index / (scores.length - 1)) * 100, y: scoreToY(score) }))
  const reached = ratio * (scores.length - 1)
  const whole = Math.floor(reached)
  const start = points[whole]!
  const end = points[whole + 1] ?? start
  const tip = { x: mix(start.x, end.x, reached - whole), y: mix(start.y, end.y, reached - whole) }
  const line = [...points.slice(0, whole + 1), tip].map(({ x, y }, index) => `${index ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`).join(" ")
  return { line, area: `${line} L${tip.x.toFixed(2)} 100 L0 100 Z`, tip }
}

/** The scale of the dashboard goes from 40 to 100. */
export const scoreToY = (score: number) => ((100 - score) / 60) * 100
