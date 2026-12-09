import { Suspense } from "react";
import { ScheduleView } from "@/components/ScheduleView";

export const metadata = { title: "Fight Schedule" };

export default function SchedulePage() {
  return (
    <Suspense>
      <ScheduleView />
    </Suspense>
  );
}
