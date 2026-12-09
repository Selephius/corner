import { Card } from "@/components/ui";
import { MOV, WEIGHT_MOVE_CARRY } from "@/lib/rating/glicko2";

export const metadata = { title: "Rating Methodology" };

export default function Methodology() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="font-display text-5xl uppercase">How the rating works</h1>
      <Card>
        <div className="space-y-4 p-6 leading-relaxed text-zinc-300">
          <p>
            Every fighter carries three numbers from the <strong>Glicko-2</strong> system: a <em>rating</em> (1500 = average
            pro), a <em>rating deviation</em> (RD, how uncertain we are) and a <em>volatility</em>. Each bout updates both
            fighters based on how surprising the result was given their ratings.
          </p>
          <h2 className="font-display text-2xl uppercase text-white">Boxing modifiers</h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>Margin of victory.</strong> The rating change is multiplied by method:{" "}
              {Object.entries(MOV).filter(([k]) => k !== "NC").map(([k, v]) => `${k} ×${v}`).join(", ")}. No contests are not rated.
            </li>
            <li>
              <strong>Inactivity.</strong> RD grows with every month outside the ring, so a long layoff makes the next result
              move the rating more. After 18 months a fighter drops off the active rankings (and returns on their next bout).
            </li>
            <li>
              <strong>Moving up.</strong> A fighter stepping up in weight keeps {Math.round(WEIGHT_MOVE_CARRY * 100)}% of their
              distance from the baseline, and their RD rises.
            </li>
          </ul>
          <h2 className="font-display text-2xl uppercase text-white">Full careers</h2>
          <p>
            Every professional bout on a fighter’s Wikipedia record is replayed in date order. When both fighters have a CORNER.
            profile, both ratings update. Opponents without a profile get a fixed estimated rating: about 1300 for a debut opponent,
            rising with each fight of the tracked boxer’s career to about 1600 after 20 fights, capped at 1400 for bouts scheduled for
            six rounds or fewer, at least 1550 for any title or eliminator bout and at least 1700 for a WBA, WBC, IBF or WBO world title fight.
          </p>
          <h2 className="font-display text-2xl uppercase text-white">Win probability</h2>
          <p>
            Head-to-head odds use the expected-score formula with both fighters’ RDs combined, so two uncertain ratings give a
            prediction closer to 50/50.
          </p>
        </div>
      </Card>
    </div>
  );
}
