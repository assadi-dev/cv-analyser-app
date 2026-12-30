/**
 * The logo: two rounded triangles that meet and read as an M, in relief like the
 * buttons. Its shape is only written here. After a change, draw the files again:
 * node scripts/logo.mjs
 *
 * No import: the script above reads this file with Node alone.
 */
export const LOGO_SHAPE = {
  size: 1024,
  left: "320,304 320,684 476,494",
  right: "704,304 704,684 548,494",
  /** Rounds the corners of the triangles. */
  stroke: 80,
  /** Height of the edge under them. */
  relief: 36,
  tileRadius: 224,
} as const

/** The hexadecimal values of the theme, for the files and images that cannot read CSS. */
export const LOGO_COLORS = {
  violet: "#7C3AED",
  violetClair: "#A78BFA",
  lavande: "#C4B5FD",
  tranche: "#4C1D95",
  blanc: "#FFFFFF",
} as const

/** Colours of the two triangles: on a violet or dark background, or on a light one. */
export const LOGO_TONES = {
  surFonce: { left: LOGO_COLORS.blanc, right: LOGO_COLORS.lavande },
  surClair: { left: LOGO_COLORS.violet, right: LOGO_COLORS.violetClair },
} as const

type LogoSvgOptions = {
  /** What is behind the triangles. "none" leaves the file transparent. */
  tile?: "rounded" | "square" | "none"
  tone?: keyof typeof LOGO_TONES
  /** Enlarges the triangles, so that they stay readable in a small icon. */
  scale?: number
}

export function logoSvg({ tile = "rounded", tone = "surFonce", scale = 1 }: LogoSvgOptions = {}) {
  const { size, left, right, stroke, relief, tileRadius } = LOGO_SHAPE
  const colors = LOGO_TONES[tone]
  const triangle = (points: string, color: string) =>
    `<polygon points="${points}" fill="${color}" stroke="${color}" stroke-width="${stroke}" stroke-linejoin="round"/>`
  const half = size / 2
  const background =
    tile === "none"
      ? ""
      : `<rect width="${size}" height="${size}" rx="${tile === "rounded" ? tileRadius : 0}" fill="${LOGO_COLORS.violet}"/>`

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">`,
    background,
    `<g transform="translate(${half} ${half}) scale(${scale}) translate(-${half} -${half})">`,
    `<g transform="translate(0 ${relief})">${triangle(left, LOGO_COLORS.tranche)}${triangle(right, LOGO_COLORS.tranche)}</g>`,
    triangle(left, colors.left),
    triangle(right, colors.right),
    "</g></svg>",
  ].join("")
}
