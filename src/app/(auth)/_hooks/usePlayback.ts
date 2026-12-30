import { useEffect, useState, type RefObject } from "react"
import type { CallbackListener, PlayerRef } from "@remotion/player"
import { FPS, sceneAt, START, type SceneId } from "../_lib/example-timeline"

interface Playback {
  isPlaying: boolean
  scene: SceneId
  toggle: () => void
}

export function usePlayback(playerRef: RefObject<PlayerRef | null>): Playback {
  const [isPlaying, setIsPlaying] = useState(true)
  const [scene, setScene] = useState<SceneId>(() => sceneAt(START))

  useEffect(() => {
    const player = playerRef.current
    if (!player) return
    const onPlay = () => setIsPlaying(true)
    const onPause = () => setIsPlaying(false)
    // At every frame, but the state only changes with the scene.
    const onFrame: CallbackListener<"frameupdate"> = ({ detail }) => setScene(sceneAt(detail.frame / FPS))
    player.addEventListener("play", onPlay)
    player.addEventListener("pause", onPause)
    player.addEventListener("frameupdate", onFrame)
    return () => {
      player.removeEventListener("play", onPlay)
      player.removeEventListener("pause", onPause)
      player.removeEventListener("frameupdate", onFrame)
    }
  }, [playerRef])

  function toggle() {
    if (isPlaying) playerRef.current?.pause()
    else playerRef.current?.play()
  }

  return { isPlaying, scene, toggle }
}
