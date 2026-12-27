import { Nunito, Shantell_Sans } from "next/font/google"

/** Texte courant et boutons. */
const nunito = Nunito({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-nunito",
})

/** Titres et grands chiffres. */
const shantell = Shantell_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-shantell",
})

/** À poser sur <html> : globals.css lit les deux variables. */
export const fontVariables = `${nunito.variable} ${shantell.variable}`
