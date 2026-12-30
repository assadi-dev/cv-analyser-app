import { useEffect, useState } from "react"

/** Goes from one item of a list to the next while it runs, and stays where it is when it stops. */
export function useRotation(count: number, isRunning: boolean, delay: number): number {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (!isRunning) return
    const timer = setInterval(() => setIndex((current) => (current + 1) % count), delay)
    return () => clearInterval(timer)
  }, [count, isRunning, delay])

  return index
}
