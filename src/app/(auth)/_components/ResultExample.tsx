import { ExampleResult } from "./example/ExampleResult"
import { ExampleStage } from "./example/ExampleStage"

/** What MatchCV does, from a CV and an offer to the dashboard. Desktop only: on a phone the form comes first. */
export function ResultExample() {
  return (
    <aside aria-labelledby="exemple" className="flex max-w-[36rem] flex-col gap-7 max-lg:hidden">
      <h2 id="exemple" className="text-4xl leading-[1.15] font-bold text-balance xl:text-5xl xl:leading-[1.12]">
        Voyez ce qu&apos;il manque à votre CV avant de l&apos;envoyer
      </h2>
      <ExampleStage>
        <ExampleResult />
      </ExampleStage>
    </aside>
  )
}
