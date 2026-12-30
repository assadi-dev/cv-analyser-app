"use client"

import { useEffect, useMemo, useRef } from "react"
import { Player, type ErrorFallback, type PlayerRef } from "@remotion/player"
import { DURATION, FPS, START, toFrame } from "../../_lib/example-timeline"
import type { Size } from "../../_hooks/useElementSize"
import { usePlayback } from "../../_hooks/usePlayback"
import { ExampleControls } from "./ExampleControls"
import { ExampleFilm } from "./ExampleFilm"

/** Remotion would write the error in the card: it goes up to ExampleBoundary instead. */
const passOn: ErrorFallback = ({ error }) => {
  throw error
}

interface ExamplePlayerProps {
  /** The film has the size of the still card, so its texts keep theirs. */
  size: Size
  /** True once the film can be seen, false when it goes away. */
  onCover: (isCovered: boolean) => void
  /** True while the film runs, false when it is paused or goes away. */
  onPlayingChange: (isPlaying: boolean) => void
}

export function ExamplePlayer({ size, onCover, onPlayingChange }: ExamplePlayerProps) {
  const playerRef = useRef<PlayerRef>(null)
  const playback = usePlayback(playerRef)

  useEffect(() => {
    onPlayingChange(playback.isPlaying)
    return () => onPlayingChange(false)
  }, [playback.isPlaying, onPlayingChange])
  // A new object would render the whole film again.
  const inputProps = useMemo(() => ({ onCover }), [onCover])

  return (
    <>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
        <Player
          ref={playerRef}
          component={ExampleFilm}
          inputProps={inputProps}
          durationInFrames={toFrame(DURATION)}
          fps={FPS}
          compositionWidth={size.width}
          compositionHeight={size.height}
          initialFrame={toFrame(START)}
          className="size-full!"
          autoPlay
          loop
          initiallyMuted
          numberOfSharedAudioTags={0}
          browserMediaControlsBehavior={{ mode: "do-nothing" }}
          clickToPlay={false}
          spaceKeyToPlayOrPause={false}
          errorFallback={passOn}
        />
      </div>
      <ExampleControls {...playback} />
    </>
  )
}
