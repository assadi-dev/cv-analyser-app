import { describe, it, expect } from "vitest"
import { bandBins, bandLevels } from "../../app/(dashboard)/analyser/_lib/voice-levels"

const BINS = 512
const SAMPLE_RATE = 48000
const BIN_HZ = SAMPLE_RATE / 2 / BINS

/** A spectrum that is `value` on the given bins and silent everywhere else. */
function spectrum(value: number, ...ranges: Array<[number, number]>) {
  const data = new Uint8Array(BINS)
  for (const [start, end] of ranges) data.fill(value, start, end)
  return data
}

describe("bandBins", () => {
  it("covers the voice, from about 100 Hz to about 3.5 kHz, in as many bands as asked", () => {
    const bins = bandBins(5, BINS, SAMPLE_RATE)

    expect(bins).toHaveLength(5)
    expect(bins[0]!.start * BIN_HZ).toBeLessThanOrEqual(100)
    expect(bins[0]!.start * BIN_HZ).toBeGreaterThan(100 - 2 * BIN_HZ)
    expect(bins[4]!.end * BIN_HZ).toBeGreaterThanOrEqual(3500)
    expect(bins[4]!.end * BIN_HZ).toBeLessThan(3500 + 2 * BIN_HZ)
  })

  it("goes up in pitch from one band to the next, wider and wider as it goes", () => {
    const bins = bandBins(5, BINS, SAMPLE_RATE)

    for (let band = 1; band < bins.length; band++) {
      expect(bins[band]!.start).toBeGreaterThan(bins[band - 1]!.start)
      expect(bins[band]!.end).toBeGreaterThan(bins[band - 1]!.end)
    }
    const widths = bins.map(({ start, end }) => end - start)
    expect(widths[4]).toBeGreaterThan(widths[0]!)
  })

  it("gives every band at least one bin, even when the analyser is too coarse for the low ones", () => {
    const bins = bandBins(5, 64, 16000)

    for (const { start, end } of bins) {
      expect(end).toBeGreaterThan(start)
      expect(start).toBeGreaterThanOrEqual(0)
      expect(end).toBeLessThanOrEqual(64)
    }
  })
})

describe("bandLevels", () => {
  const bins = bandBins(5, BINS, SAMPLE_RATE)
  const rest = [0, 0, 0, 0, 0]

  it("is flat in silence", () => {
    expect(bandLevels(new Uint8Array(BINS), bins, rest)).toEqual(rest)
  })

  it("ignores what is under the noise floor, the room's own hum", () => {
    expect(bandLevels(spectrum(50, [0, BINS]), bins, rest)).toEqual(rest)
  })

  it("raises only the band that is loud", () => {
    const loud = bins[2]!
    const levels = bandLevels(spectrum(200, [loud.start, loud.end]), bins, rest)

    expect(levels[2]).toBeGreaterThan(0.5)
    expect([levels[0], levels[4]]).toEqual([0, 0])
  })

  it("never goes past 1, however loud", () => {
    const levels = bandLevels(spectrum(255, [0, BINS]), bins, rest)

    expect(Math.max(...levels)).toBe(1)
    expect(Math.min(...levels)).toBeGreaterThan(0)
  })

  it("holds the high bands back less than the low ones, since a voice is weaker up there", () => {
    const first = bins[0]!
    const last = bins[4]!
    const quiet = 150

    const low = bandLevels(spectrum(quiet, [first.start, first.end]), bins, rest)[0]!
    const high = bandLevels(spectrum(quiet, [last.start, last.end]), bins, rest)[4]!

    expect(high).toBeGreaterThan(low)
  })

  it("rises at once and falls back gradually, so the bars do not flicker", () => {
    const loud = bins[1]!
    const up = bandLevels(spectrum(220, [loud.start, loud.end]), bins, rest)
    const first = up[1]!
    expect(first).toBeGreaterThan(0.5)

    const falling = bandLevels(new Uint8Array(BINS), bins, up)
    expect(falling[1]).toBeGreaterThan(0)
    expect(falling[1]).toBeLessThan(first)

    const later = bandLevels(new Uint8Array(BINS), bins, falling)
    expect(later[1]).toBeLessThan(falling[1]!)
  })

  it("lets a bar fall from the top by the same share each frame, down to nothing", () => {
    let levels = bandLevels(spectrum(255, [0, BINS]), bins, rest)
    for (let frame = 0; frame < 60; frame++) levels = bandLevels(new Uint8Array(BINS), bins, levels)

    expect(Math.max(...levels)).toBeLessThan(0.01)
  })

  it("jumps back up when the band gets louder again than where the bar had fallen to", () => {
    const loud = bins[3]!
    const falling = [0, 0, 0, 0.3, 0]

    const levels = bandLevels(spectrum(240, [loud.start, loud.end]), bins, falling)

    expect(levels[3]).toBeGreaterThan(0.3 * 0.82)
    expect(levels[3]).toBeGreaterThan(0.6)
  })
})
