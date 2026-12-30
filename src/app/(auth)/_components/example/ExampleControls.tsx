import { Pause, Play } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { cn } from "@/lib/utils"
import { SCENES, type SceneId } from "../../_lib/example-timeline"

interface ExampleControlsProps {
  isPlaying: boolean
  scene: SceneId
  toggle: () => void
}

/** Under the card, out of the flow: the page does not move when they come. */
export function ExampleControls({ isPlaying, scene, toggle }: ExampleControlsProps) {
  return (
    <div className="@container absolute inset-x-0 top-full mt-4 flex items-center gap-5 text-sm">
      <Button
        variant="outline"
        size="icon-sm"
        aria-label={isPlaying ? "Mettre l'animation en pause" : "Relancer l'animation"}
        onClick={toggle}
      >
        {isPlaying ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
      </Button>
      <ol aria-hidden="true" className="flex gap-4">
        {SCENES.map(({ id, label }) => (
          <li key={id} className={cn("inline-grid *:col-start-1 *:row-start-1", id !== scene && "@max-[32rem]:hidden")}>
            <span className={cn(id === scene ? "font-extrabold text-secondary-foreground" : "text-muted-foreground")}>{label}</span>
            {/* Keeps the room of the bold name: the others do not move. */}
            <span className="invisible font-extrabold">{label}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}
