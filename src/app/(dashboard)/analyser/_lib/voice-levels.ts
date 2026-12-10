/** Voice sits between these: below is rumble, above is mostly hiss. */
const VOICE_LOW_HZ = 100
const VOICE_HIGH_HZ = 3500

/**
 * `getByteFrequencyData` reports each bin on 0-255 across the analyser's
 * decibel range. Under the floor is the room, at the ceiling is a voice close to
 * the microphone; the bars use what is in between.
 */
const NOISE_FLOOR = 60
const FULL_SCALE = 230

/**
 * A voice carries most of its energy low and less the higher it goes, so with
 * one scale for all the left-hand bars would sit at the top and the right-hand
 * ones barely move. Each band gets a little more gain than the one before: the
 * first is held back, the last is boosted.
 */
const LOW_BAND_GAIN = 0.6
const HIGH_BAND_GAIN = 1.5

/** The share of its height a bar keeps from one frame to the next as it falls. */
const RELEASE = 0.82

/** The range of analyser bins a band covers: from `start`, up to but not including `end`. */
export interface BinRange {
  start: number
  end: number
}

/**
 * Splits the voice range into `bandCount` bands, evenly on a log scale, which is
 * how pitch is heard: each band is the same musical distance as the last, so the
 * low ones are narrow and the high ones wide.
 */
export function bandBins(bandCount: number, binCount: number, sampleRate: number): BinRange[] {
  const binWidthHz = sampleRate / 2 / binCount
  const ratio = (VOICE_HIGH_HZ / VOICE_LOW_HZ) ** (1 / bandCount)

  return Array.from({ length: bandCount }, (_, band) => {
    const lowHz = VOICE_LOW_HZ * ratio ** band
    const highHz = VOICE_LOW_HZ * ratio ** (band + 1)
    const start = Math.min(binCount - 1, Math.floor(lowHz / binWidthHz))
    // Rounding the top up and the bottom down leaves every band at least one
    // bin, however narrow it is at this resolution.
    const end = Math.min(binCount, Math.ceil(highHz / binWidthHz))
    return { start, end }
  })
}

/**
 * How high each bar should stand, 0 to 1, for one frame of spectrum.
 *
 * A bar rises at once with its band and falls back gradually, as a level meter
 * does: following the raw values frame by frame would make it flicker.
 * `previous` is the levels of the frame before.
 */
export function bandLevels(spectrum: Uint8Array, bins: readonly BinRange[], previous: readonly number[]): number[] {
  const lastBand = Math.max(1, bins.length - 1)

  return bins.map(({ start, end }, band) => {
    let sum = 0
    for (let bin = start; bin < end; bin++) sum += spectrum[bin] ?? 0
    const average = sum / (end - start)

    const gain = LOW_BAND_GAIN + ((HIGH_BAND_GAIN - LOW_BAND_GAIN) * band) / lastBand
    const heard = Math.min(1, Math.max(0, ((average - NOISE_FLOOR) / (FULL_SCALE - NOISE_FLOOR)) * gain))
    return Math.max(heard, (previous[band] ?? 0) * RELEASE)
  })
}
