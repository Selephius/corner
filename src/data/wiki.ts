/** Shape of src/data/wiki.json, produced by `npm run import:wiki`. */
import raw from "./wiki.json";
import { MANUAL_FIGHTERS } from "./manualFighters";

export interface WikiBout {
  no: number | null;
  result: "W" | "L" | "D" | "NC";
  opponent: string;
  opponentWiki: string | null;
  type: string;
  round: number | null;
  rounds: number | null;
  time: string | null;
  date: string;
  location: string;
  country: string | null;
  notes: string | null;
  division: string | null;
}

export interface WikiImage {
  src: string;
  file: string;
  author: string;
  license: string;
  licenseUrl: string | null;
  sourceUrl: string;
}

export interface WikiFighter {
  slug: string;
  wiki: string;
  url: string;
  name: string;
  description: string | null;
  sex: "M" | "F";
  division: string;
  seed: boolean;
  titles: string[];
  dob?: string | null;
  birthPlace?: string;
  heightCm?: number | null;
  reachCm?: number | null;
  stance?: "Orthodox" | "Southpaw" | "Switch" | null;
  nationality?: string;
  nickname?: string;
  country?: string | null;
  story: string[];
  views?: number | null; // avg monthly Wikipedia pageviews, last 6 months
  legend?: boolean; // retired all-time great (src/data/legends.ts)
  articleBytes?: number; // size of the article HTML (fan-interest fallback)
  image: WikiImage | null;
  bouts: WikiBout[];
}

const imported = raw as unknown as { source: string; fetchedAt: string; fighters: Record<string, WikiFighter> };
// hand-kept fighters without an article (src/data/manualFighters.ts); an imported article wins
export const WIKI = { ...imported, fighters: { ...MANUAL_FIGHTERS, ...imported.fighters } };
