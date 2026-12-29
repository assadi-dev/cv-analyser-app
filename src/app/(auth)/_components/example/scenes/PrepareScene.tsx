import { BriefcaseBusiness, FileText, Zap } from "lucide-react"
import { EXAMPLE } from "../../../_lib/example"
import { mix, press, progress } from "../../../_lib/example-timeline"
import { DroppedDocument } from "../DroppedDocument"
import { ReliefFace } from "../ReliefFace"
import { SceneLayer, type SceneProps } from "../SceneLayer"

export function PrepareScene({ time }: SceneProps) {
  return (
    <SceneLayer id="prepare" time={time} className="px-6 pb-7">
      <p className="font-heading text-2xl leading-snug font-bold">Décrochez l&apos;entretien</p>
      <p className="text-muted-foreground">Comparez votre CV à l&apos;offre.</p>
      <div className="mt-4 mb-5 grid min-h-0 flex-1 grid-cols-2 gap-3">
        <DroppedDocument time={time} at={0.4} icon={FileText} label="Votre CV" title={EXAMPLE.cv.name} detail={EXAMPLE.cv.detail} />
        <DroppedDocument time={time} at={1} icon={BriefcaseBusiness} label="L'offre" title={EXAMPLE.offer.title} detail={EXAMPLE.offer.city} />
      </div>
      <ReliefFace size="lg" pressed={press(time, 2.4)} style={{ opacity: mix(0.5, 1, progress(time, 1.75, 1.95)) }}>
        <Zap />
        Lancer l&apos;analyse
      </ReliefFace>
    </SceneLayer>
  )
}
