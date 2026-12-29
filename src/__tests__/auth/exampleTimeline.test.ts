import { describe, expect, it } from "vitest"
import { STEPS } from "@/app/(dashboard)/analyser/_lib/analyse-steps"
import { between, measureAnchors } from "@/app/(auth)/_lib/anchors"
import { boardPan } from "@/app/(auth)/_lib/board-pan"
import { confettiAt, CONFETTI_LIFE } from "@/app/(auth)/_lib/confetti"
import { EXAMPLE } from "@/app/(auth)/_lib/example"
import {
  analysisAt,
  BOARD_TIMES,
  boardAt,
  chatAt,
  curveAt,
  demandAt,
  DURATION,
  grow,
  press,
  SCENES,
  sceneAt,
  sceneOpacity,
  scoreAt,
  START,
} from "@/app/(auth)/_lib/example-timeline"

const { board, chat, dashboard, requirements, score } = EXAMPLE

describe("the scenes of the example", () => {
  it("follow one another without a hole, up to the end of the loop", () => {
    expect(SCENES.map(({ id }) => id)).toEqual(["prepare", "analysis", "result", "chat", "board", "dashboard"])
    SCENES.forEach(({ from }, index) => expect(from).toBe(SCENES[index - 1]?.to ?? 0))
    expect(SCENES.at(-1)!.to).toBe(DURATION)
  })

  it("never show two at a time", () => {
    for (let time = 0; time <= DURATION; time += 0.05) {
      expect(SCENES.filter(({ id }) => sceneOpacity(time, id) > 0).length).toBeLessThanOrEqual(1)
    }
  })

  it("start on the finished result, which is what the still card shows", () => {
    expect(sceneAt(START)).toBe("result")
    expect(sceneOpacity(START, "result")).toBe(1)
    expect(scoreAt(START, score)).toMatchObject({ value: score, opacity: 1, signOpacity: 1, toChat: 0, toDashboard: 0 })
    requirements.forEach((_, index) => expect(demandAt(START, index)).toEqual({ opacity: 1, scale: 1, flight: 1 }))
  })
})

describe("the analysis", () => {
  it("goes through the four steps, up to 100 % before it leaves", () => {
    expect(analysisAt(3)).toMatchObject({ done: 0, percent: 0 })
    expect(analysisAt(5)).toMatchObject({ done: 2, percent: 50 })
    expect(analysisAt(6.3).done).toBe(STEPS.length)
    expect(analysisAt(6.3).percent).toBeCloseTo(100)
    expect(sceneOpacity(6.3, "analysis")).toBe(1)
  })

  it("only finds the demands the CV has", () => {
    requirements.forEach(({ covered }, index) => expect(demandAt(6.4, index).opacity).toBe(covered ? 1 : 0))
  })
})

describe("the chat", () => {
  it("types the question, sends it, then writes the answer", () => {
    expect(chatAt(12, chat.question, chat.answer)).toEqual({ draft: "", written: 0 })
    expect(chatAt(13.1, chat.question, chat.answer).draft).toBe(chat.question)
    expect(chatAt(13.4, chat.question, chat.answer).draft).toBe("")
    expect(chatAt(15, chat.question, chat.answer).written).toBe(chat.answer.length)
  })

  it("grows by stages", () => {
    const stages = [{ at: 0, value: 50 }, { at: 1, value: 90 }, { at: 2, value: 200 }]
    expect([0, 0.9, 1.5, 3].map((time) => grow(time, stages))).toEqual([50, 50, 90, 200])
  })
})

describe("the board", () => {
  const { toInterview, toAccepted } = BOARD_TIMES

  it("drags the card to the interviews, lets it go, then takes it again to the accepted ones", () => {
    expect(boardAt(toInterview.grab - 0.1).toInterview).toMatchObject({ isDragged: false, moved: 0, lifted: 0 })
    expect(boardAt(toInterview.drop - 0.1).toInterview).toMatchObject({ isDragged: true, isOver: true, lifted: 1 })

    const between = boardAt(toAccepted.grab - 0.1)
    expect(between.toInterview).toMatchObject({ isDropped: true, moved: 1, lifted: 0, settled: 1 })
    expect(between.toAccepted).toMatchObject({ isDragged: false, moved: 0, lifted: 0 })

    expect(boardAt(toAccepted.drop + 0.5).toAccepted).toMatchObject({ isDropped: true, moved: 1, lifted: 0, settled: 1 })
  })

  it("throws confetti at each drop, and clears them before the next scene", () => {
    const thrownAt = (time: number) => {
      const state = boardAt(time)
      return [confettiAt(state.toInterview.confettiAge, "interview").length, confettiAt(state.toAccepted.confettiAge, "accepted").length]
    }
    expect(thrownAt(toInterview.drop)).toEqual([0, 0])
    expect(thrownAt(toInterview.drop + 0.2)).toEqual([expect.any(Number), 0])
    expect(thrownAt(toInterview.drop + 0.2)[0]).toBeGreaterThan(0)
    expect(thrownAt(toAccepted.drop + 0.2)[1]).toBeGreaterThan(0)
    expect(thrownAt(SCENES.find(({ id }) => id === "dashboard")!.from)).toEqual([0, 0])
  })

  it("draws the same confetti each time it goes through a moment", () => {
    expect(confettiAt(CONFETTI_LIFE / 2, "accepted")).toEqual(confettiAt(CONFETTI_LIFE / 2, "accepted"))
  })

  it("scrolls only when its last column is out of sight", () => {
    const box = (x: number, width: number) => ({ x, y: 0, width, height: 100 })
    expect(boardPan({ "board-view": box(24, 528), "board-last": box(383, 169) })).toBe(0)
    expect(boardPan({ "board-view": box(24, 368), "board-last": box(402, 179) })).toBe(189)
  })

  it("ends up with the numbers of the dashboard", () => {
    expect(board.accepted.count + 1).toBe(dashboard.accepted)
    expect(board.interview.count + board.accepted.count + 1).toBe(dashboard.interviews)
  })
})

it("presses a button, then lets it go", () => {
  expect([1, 1.2, 1.5].map((time) => press(time, 1))).toEqual([0, 1, 0])
})

it("draws the curve up to the last score", () => {
  expect(curveAt(0, dashboard.scores).tip.x).toBe(0)
  const { tip, line } = curveAt(1, dashboard.scores)
  expect(tip.x).toBe(100)
  expect(tip.y).toBeCloseTo(((100 - score) / 60) * 100)
  expect(line).not.toContain("NaN")
})

describe("the anchors", () => {
  it("lay a box over another one", () => {
    const home = { x: 100, y: 10, width: 80, height: 40 }
    const target = { x: 20, y: 200, width: 40, height: 20 }
    expect(between(home, target, home, 0)).toEqual({ x: -80, y: 190, scale: 0.5 })
    expect(between(home, target, home, 1)).toEqual({ x: 0, y: 0, scale: 1 })
  })

  it("stay finite when nothing is laid out", () => {
    const root = document.createElement("div")
    root.innerHTML = '<p data-anchor="score"></p>'
    const box = measureAnchors(root).score!
    expect(between(box, box, box, 0.5)).toEqual({ x: 0, y: 0, scale: 1 })
  })
})
