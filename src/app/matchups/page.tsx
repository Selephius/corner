import { Suspense } from "react";
import { MatchupsView } from "@/components/MatchupsView";
import { dreamFightCards } from "@/lib/matchups";

export const metadata = { title: "Dream Fights" };

export default function MatchupsPage() {
  return (
    <Suspense>
      <MatchupsView fights={dreamFightCards()} />
    </Suspense>
  );
}
