import { Suspense } from "react";
import { CompareView } from "@/components/CompareView";

export const metadata = { title: "Head-to-Head · Tale of the Tape" };

export default function ComparePage() {
  return (
    <Suspense>
      <CompareView />
    </Suspense>
  );
}
