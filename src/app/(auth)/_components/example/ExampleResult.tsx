import { EXAMPLE } from "../../_lib/example"
import { DemandPill } from "./DemandPill"
import { ExampleAdvice } from "./ExampleAdvice"
import { ExampleBadge } from "./ExampleBadge"
import { ExampleScore } from "./ExampleScore"

/**
 * The result of an analysis, still. It is what the page shows before the
 * animation, without it, and what a screen reader reads in both cases.
 * ResultScene lays out the same pieces: a change here goes there too.
 */
export function ExampleResult() {
  return (
    <>
      <div className="flex items-start justify-between gap-6">
        <div>
          <ExampleBadge className="mb-2" />
          <p className="font-heading text-2xl leading-snug font-bold">{EXAMPLE.summary}</p>
          <p className="text-muted-foreground">{EXAMPLE.offer.title}, {EXAMPLE.offer.city}</p>
        </div>
        <ExampleScore>{EXAMPLE.score}</ExampleScore>
      </div>
      <ul className="flex flex-wrap gap-2" aria-label="Demandes de l'offre">
        {EXAMPLE.requirements.map(({ label, covered }) => (
          <li key={label}>
            <DemandPill label={label} covered={covered} />
          </li>
        ))}
      </ul>
      <ExampleAdvice />
      <p className="sr-only">
        MatchCV vous aide ensuite à écrire la ligne qui manque, puis suit vos scores et vos candidatures.
      </p>
    </>
  )
}
