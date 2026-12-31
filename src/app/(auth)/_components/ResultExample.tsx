"use client"

import { useState } from "react"
import { ExampleResult } from "./example/ExampleResult"
import { ExampleStage } from "./example/ExampleStage"
import RotatingSlogan from "./RotatingSlogan"

/** What MatchCV does, from a CV and an offer to the dashboard. Desktop only: on a phone the form comes first. */
export function ResultExample() {
  // The slogans change with the film, so its pause button stops them too.
  const [isPlaying, setIsPlaying] = useState(false)

  return (
    <aside aria-labelledby="exemple" className="arrive rang-1 flex max-w-[36rem] flex-col gap-7 max-lg:hidden">
      <h2 id="exemple" className="text-4xl leading-[1.15] font-bold text-balance xl:text-5xl xl:leading-[1.12]">
        <RotatingSlogan isRunning={isPlaying} />
      </h2>
      <ExampleStage onPlayingChange={setIsPlaying}>
        <ExampleResult />
      </ExampleStage>
    </aside>
  )
}
