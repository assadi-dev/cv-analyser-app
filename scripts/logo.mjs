// Draws every file of the logo from src/lib/logo.ts: node scripts/logo.mjs
import { mkdir, writeFile } from "node:fs/promises"
import sharp from "sharp"
import { logoSvg } from "../src/lib/logo.ts"

const root = new URL("../", import.meta.url)
const write = (path, content) => writeFile(new URL(path, root), content)
const png = (options, size) => sharp(Buffer.from(logoSvg(options))).resize(size, size).png().toBuffer()

/** An .ico file that holds one PNG per size. */
function ico(images) {
  const header = Buffer.alloc(6)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(images.length, 4)
  let offset = header.length + 16 * images.length
  const entries = images.map(({ size, data }) => {
    const entry = Buffer.alloc(16)
    entry.writeUInt8(size, 0)
    entry.writeUInt8(size, 1)
    entry.writeUInt16LE(1, 4)
    entry.writeUInt16LE(32, 6)
    entry.writeUInt32LE(data.length, 8)
    entry.writeUInt32LE(offset, 12)
    offset += data.length
    return entry
  })
  return Buffer.concat([header, ...entries, ...images.map(({ data }) => data)])
}

await mkdir(new URL("public/icons/", root), { recursive: true })
await mkdir(new URL("public/logo/", root), { recursive: true })

// Browser tab: larger triangles, to be read at 16 px.
await write("src/app/icon.svg", `${logoSvg({ scale: 1.4 })}\n`)
const favicon = await Promise.all([16, 32, 48].map(async (size) => ({ size, data: await png({ scale: 1.4 }, size) })))
await write("src/app/favicon.ico", ico(favicon))

// Installed application. iOS rounds the corners itself, and Android cuts the maskable icon.
await write("src/app/apple-icon.png", await png({ tile: "square", scale: 1.2 }, 180))
await write("public/icons/icon-192.png", await png({ scale: 1.25 }, 192))
await write("public/icons/icon-512.png", await png({ scale: 1.25 }, 512))
await write("public/icons/maskable-512.png", await png({ tile: "square", scale: 1.1 }, 512))

// Transparent versions: "logo" for a light background, "logo-clair" for a dark one.
for (const [name, tone] of [["logo", "surClair"], ["logo-clair", "surFonce"]]) {
  const options = { tile: "none", tone, scale: 1.6 }
  await write(`public/logo/${name}.svg`, `${logoSvg(options)}\n`)
  await write(`public/logo/${name}.png`, await png(options, 1024))
}
