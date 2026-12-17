import type { Metadata } from "next";
import { AdminView } from "@/components/AdminView";
import { pickResults } from "@/lib/pickResults";

export const metadata: Metadata = { title: "Moderation", robots: { index: false, follow: false } };

export default function Page() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="font-display text-5xl uppercase">Moderation</h1>
      <AdminView results={pickResults()} />
    </div>
  );
}
