// European & British elite titles: the only regional belts CORNER. tracks.
// Current holders come from scripts/import-regional.mjs (Wikipedia) → regional.json.
import holders from "./regional.json";

export const REGIONAL = [
  { code: "EBU", name: "European Boxing Union", short: "EBU", color: "#4c7bd9", founded: 1946 },
  { code: "BRITISH", name: "British Boxing Board of Control", short: "British", color: "#c9a227", founded: 1929 },
  { code: "COMMONWEALTH", name: "Commonwealth Boxing Council", short: "Commonwealth", color: "#2fa57a", founded: 1954 },
] as const;
export type RegionalCode = (typeof REGIONAL)[number]["code"];

export interface RegionalHolder {
  division: string; // division slug
  name: string;
  wiki: string | null; // English Wikipedia title
}
export const REGIONAL_HOLDERS = holders as { fetchedAt: string | null; titles: Record<RegionalCode, RegionalHolder[]> };
