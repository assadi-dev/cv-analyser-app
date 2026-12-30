import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { ImageResponse } from "next/og"
import { APP_NAME, APP_SLOGAN } from "@/lib/app-name"
import { logoSvg } from "@/lib/logo"

/** The image of a shared link, drawn when the application is built. */
export const alt = `${APP_NAME} : ${APP_SLOGAN}`
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

const font = (file: string) => readFile(join(process.cwd(), "src/assets/fonts", file))

export default async function OpenGraphImage() {
  const [shantell, nunito] = await Promise.all([font("ShantellSans-Bold.ttf"), font("Nunito-SemiBold.ttf")])
  const mark = `data:image/svg+xml;base64,${Buffer.from(logoSvg({ scale: 1.3 })).toString("base64")}`

  // ImageResponse does not read Tailwind: these styles only exist in the image.
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 36,
          background: "linear-gradient(180deg, #F8F7FF 0%, #EFEBFF 55%, #E3E9FF 100%)",
          color: "#0F172A",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
          <img src={mark} width={168} height={168} alt="" />
          <div style={{ fontFamily: "Shantell Sans", fontSize: 112 }}>{APP_NAME}</div>
        </div>
        <div style={{ fontFamily: "Nunito", fontSize: 46, color: "#5B21B6" }}>{APP_SLOGAN}</div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Shantell Sans", data: shantell, weight: 700, style: "normal" },
        { name: "Nunito", data: nunito, weight: 600, style: "normal" },
      ],
    },
  )
}
