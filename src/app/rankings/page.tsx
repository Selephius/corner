import Link from "next/link";
import { WEIGHT_CLASSES, divisionName } from "@/lib/data";

export const metadata = { title: "Rankings" };

export default function RankingsIndex() {
  return (
    <div>
      <h1 className="font-display text-5xl uppercase">Rankings</h1>
      <ul className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {["p4p", ...WEIGHT_CLASSES.map((w) => w.slug)].map((k) => (
          <li key={k}>
            <Link href={`/rankings/${k}`} className="block rounded-lg border border-line bg-panel px-4 py-3 font-semibold hover:border-mute">
              {divisionName(k)}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
