import { Suspense } from "react";
import { CompareView } from "@/components/CompareView";
import { getFighters } from "@/lib/data";

export const metadata = { title: "Head-to-Head · Tale of the Tape" };

export default function ComparePage() {
  const options = getFighters()
    .map((f) => ({ slug: f.slug, name: f.name }))
    .sort((x, y) => x.name.localeCompare(y.name));
  return (
    <Suspense>
      <CompareView options={options} />
    </Suspense>
  );
}
