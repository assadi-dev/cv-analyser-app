import { describe, expect, it } from "vitest"
import { currentPlace, isMove, placeCard, rankOf, withStatus, type BoardColumns } from "@/app/(dashboard)/candidatures/_lib/board"
import { burstsFor } from "@/app/(dashboard)/candidatures/_lib/celebration"
import { toCreatePayload, toFormValues, toUpdatePayload } from "@/app/(dashboard)/candidatures/_lib/candidature.mapper"
import { CANDIDATURE_FORM_DEFAULTS } from "@/app/(dashboard)/candidatures/_lib/candidature.schema"
import { checkCvFile } from "@/lib/cv-file"
import { findDropTarget } from "@/app/(dashboard)/candidatures/_lib/drop-target"
import { filterCards, sortCards } from "@/app/(dashboard)/candidatures/_lib/filter-cards"
import { board, card, detail } from "./cards"

const ids = (columns: BoardColumns, status: keyof BoardColumns) => columns[status].map((one) => one.id).join("")
const a = card("a", "to_send"), b = card("b", "to_send"), c = card("c", "to_send"), d = card("d", "sent")
const { columns } = board(a, b, c, d)

describe("a move on the board", () => {
  it("goes above `after_id`, else under `before_id`, else to the end", () => {
    expect(ids(placeCard(columns, c, { status: "to_send", before_id: "a", after_id: "b" }), "to_send")).toBe("acb")
    expect(ids(placeCard(columns, a, { status: "to_send", before_id: "b", after_id: null }), "to_send")).toBe("bac")
    expect(ids(placeCard(columns, a, { status: "sent", before_id: null, after_id: null }), "sent")).toBe("da")
  })
  it("is undone by the place the card had, wherever that was", () => {
    for (const one of [a, b, c]) {
      const from = currentPlace(columns, one.id)!
      const moved = placeCard(columns, withStatus(one, "sent"), { status: "sent", before_id: null, after_id: "d" })
      expect(placeCard(moved, one, from)).toEqual(columns)
    }
  })
  it("is nothing when the card stays where it is", () => {
    expect(isMove(columns, "b", { status: "to_send", before_id: "a", after_id: "c" })).toBe(false)
    expect(isMove(columns, "c", { status: "to_send", before_id: null, after_id: null })).toBe(false)
    expect(isMove(columns, "b", { status: "to_send", before_id: null, after_id: "a" })).toBe(true)
    expect(isMove(columns, "x", { status: "sent", before_id: null, after_id: null })).toBe(false)
  })
  it("dates the sending once, and forgets it when it is to be sent again", () => {
    expect(withStatus(a, "sent").sent_at).not.toBeNull()
    expect(withStatus({ ...d, sent_at: "2026-12-01" }, "interview").sent_at).toBe("2026-12-01")
    expect(withStatus({ ...d, sent_at: "2026-12-01" }, "to_send").sent_at).toBeNull()
  })
  it("tells the rank of a card", () => expect(rankOf(columns, "b")).toEqual({ rank: 2, total: 3 }))
})

describe("where a dragged card lands", () => {
  const box = (left: number, top: number, height: number) => ({ left, right: left + 100, top, bottom: top + height })
  const at = (x: number, y: number) =>
    findDropTarget({ x, y }, [
      { status: "to_send", box: box(0, 0, 300), cards: [{ id: "a", box: box(0, 50, 100) }, { id: "b", box: box(0, 160, 100) }] },
      { status: "sent", box: box(120, 0, 80), cards: [] },
    ])
  it("above a card whose middle is lower, else at the end", () => {
    expect(at(50, 60)).toEqual({ status: "to_send", before_id: null, after_id: "a" })
    expect(at(50, 140)).toEqual({ status: "to_send", before_id: "a", after_id: "b" })
    expect(at(50, 900)).toEqual({ status: "to_send", before_id: "b", after_id: null })
  })
  it("in the nearest column, even between two or under a short one", () => {
    expect(at(112, 60)?.status).toBe("sent")
    expect(at(170, 900)).toEqual({ status: "sent", before_id: null, after_id: null })
  })
})

describe("the filters shared by both views", () => {
  const cards = [
    card("1", "sent", { company_name: "Orée", company_city: "Évry", score: 60, created_at: "2026-12-01T00:00:00Z" }),
    card("2", "sent", { company_name: "Belvo", contract_type: null, created_at: "2026-12-03T00:00:00Z" }),
    card("3", "sent", { company_name: "Zéphyr", score: 80, created_at: "2026-12-02T00:00:00Z" }),
  ]
  const found = (search: string, contract: "CDI" | null = null) => filterCards(cards, { search, contract }).map((one) => one.id).join("")
  it("look for every word, without accents", () => {
    expect(found("evry backend")).toBe("1")
    expect(found("ORÉE belvo")).toBe("")
    expect(found("", "CDI")).toBe("13")
  })
  it("sort without changing the list, the cards without a score last", () => {
    const order = (sort: "date" | "score" | "company") => sortCards(cards, sort).map((one) => one.id).join("")
    expect([order("date"), order("score"), order("company")]).toEqual(["231", "312", "213"])
    expect(cards[0]?.id).toBe("1")
  })
})

describe("what the form sends", () => {
  it("null, not an empty text, for what is not known", () => {
    const payload = toCreatePayload({ ...CANDIDATURE_FORM_DEFAULTS, company_name: " Orée ", notes: "  " })
    expect(payload).toMatchObject({ company_name: "Orée", contract_type: null, work_mode: null, source_platform: null, cv_id: null, analyse_id: null, notes: null })
  })
  it("only the fields that changed", () => {
    const original = detail(a, { job_description: null, notes: "Relancer" })
    const values = toFormValues(original)
    expect(toUpdatePayload(original, values)).toEqual({})
    expect(toUpdatePayload(original, { ...values, contract_type: "", job_description: "Une offre" })).toEqual({
      contract_type: null,
      job_description: "Une offre",
    })
    expect(toUpdatePayload(original, { ...values, notes: "" })).toEqual({ notes: null })
  })
})

it("accepts a PDF of 5 MB at most", () => {
  const file = (name: string, size: number, type = "") => Object.defineProperty(new File([""], name, { type }), "size", { value: size })
  expect(checkCvFile(file("cv.PDF", 10))).toBeNull()
  expect(checkCvFile(file("cv.docx", 10))).toBe("Ce fichier n'est pas un PDF.")
  expect(checkCvFile(file("cv.pdf", 5 * 1024 * 1024))).toBeNull()
  expect(checkCvFile(file("cv.pdf", 5 * 1024 * 1024 + 1))).toBe("Ce fichier dépasse 5 Mo.")
})

it("shoots once for an interview, three times for an acceptance", () => {
  const count = (status: "sent" | "rejected" | "interview" | "accepted") => burstsFor(status, { x: 0, y: 0 }).length
  expect([count("sent"), count("rejected"), count("interview"), count("accepted")]).toEqual([0, 0, 1, 3])
})
