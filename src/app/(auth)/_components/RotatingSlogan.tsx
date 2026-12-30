import { stagger, type Variants } from "motion/react"
import * as motion from "motion/react-client"
import { APP_SLOGANS } from "@/lib/app-name"
import { useRotation } from "../_hooks/useRotation"

/** How long each slogan stays. */
export const SLOGAN_DURATION = 6000

/** The words of a slogan come one after the other, once the former one has left. */
const LINE: Variants = {
  shown: { transition: { delayChildren: stagger(0.07, { startDelay: 0.2 }) } },
  gone: {},
}

/** A word rises from below and leaves by the top. With less motion asked for, it only fades. */
const WORD: Variants = {
  shown: { opacity: 1, y: ["0.5em", "0em"], transition: { type: "spring", visualDuration: 0.4, bounce: 0.25 } },
  gone: { opacity: 0, y: "-0.3em", transition: { duration: 0.2, ease: "easeIn" } },
}

/**
 * The slogans, one after the other in the same place. They are stacked: the
 * longest gives the height, so nothing below moves. Screen readers get both.
 */
export default function RotatingSlogan({ isRunning }: { isRunning: boolean }) {
  const active = useRotation(APP_SLOGANS.length, isRunning, SLOGAN_DURATION)

  return (
    <span className="grid">
      {APP_SLOGANS.map((slogan, index) => (
        <motion.span
          key={slogan}
          data-active={index === active}
          className="col-start-1 row-start-1 text-balance"
          variants={LINE}
          // The first one is there as soon as the page is.
          initial={false}
          animate={index === active ? "shown" : "gone"}
        >
          {slogan.split(" ").map((word, position) => (
            <span key={position}>
              <motion.span className="inline-block" variants={WORD}>
                {word}
              </motion.span>{" "}
            </span>
          ))}
        </motion.span>
      ))}
    </span>
  )
}
