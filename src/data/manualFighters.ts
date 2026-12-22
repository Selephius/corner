// Fighters with no Wikipedia article, kept by hand in the same shape as the import (src/data/wiki.json).
// Merged in src/data/wiki.ts; an imported article with the same slug wins, so delete the entry once one exists.
// Facts only (date, opponent, result, method, round, place), sent by the owner (Dec 2026). Story: manualStories.ts.
import type { WikiBout, WikiFighter } from "./wiki";

const AU = (place: string): Pick<WikiBout, "location" | "country"> => ({ location: `${place}, New South Wales, Australia`, country: "AU" });
const TH = { location: "Singmanassak Muaythai School, Pathum Thani, Thailand", country: "TH" };
const bout = (no: number, date: string, opponent: string, result: WikiBout["result"], type: string, round: number, rounds: number, where: Pick<WikiBout, "location" | "country">, notes: string | null = null): WikiBout => ({
  no, result, opponent, opponentWiki: null, type, round, rounds, time: null, date, ...where, notes, division: "featherweight",
});

export const MANUAL_FIGHTERS: Record<string, WikiFighter> = {
  "skye-falzon": {
    slug: "skye-falzon",
    wiki: "Skye Falzon",
    url: "",
    name: "Skye Falzon",
    description: "Australian boxer",
    sex: "F",
    division: "women-featherweight",
    seed: true,
    titles: [],
    dob: null,
    birthPlace: "Batemans Bay, New South Wales, Australia",
    stance: "Orthodox",
    country: "AU",
    story: [],
    image: null,
    // newest first, like the import
    bouts: [
      bout(14, "2026-09-11", "Monika Singh", "W", "UD", 10, 10, AU("Canterbury-Hurlstone Park RSL, Hurlstone Park")),
      bout(13, "2025-08-23", "Usanakorn Thawilsuhannawang", "W", "TKO", 5, 10, AU("Bay Pavilions, Batemans Bay")),
      bout(12, "2025-02-22", "Jittamat Phomta", "W", "KO", 4, 10, TH),
      bout(11, "2024-11-30", "Nattarat Prempida", "W", "TKO", 5, 10, AU("Soldiers Club, Batemans Bay")),
      bout(10, "2024-08-24", "Wanasanan Onuch", "W", "TKO", 2, 10, TH),
      bout(9, "2024-05-04", "Pannaporn Kaewpawong", "W", "TKO", 5, 10, AU("Towradgi Beach Hotel, Towradgi")),
      bout(8, "2023-06-30", "Thanchanok Phanan", "W", "UD", 8, 8, AU("Fraternity Club, Fairy Meadow")),
      bout(7, "2023-04-09", "Pattarawan Thaosuwan", "W", "UD", 6, 6, TH),
      bout(6, "2023-03-25", "Somwang Sawinchai", "W", "TKO", 2, 6, TH),
      bout(5, "2023-02-04", "Pornnapus Katipatee", "W", "UD", 6, 6, AU("Soldiers Club, Batemans Bay")),
      bout(4, "2022-10-15", "Arisa Camna", "W", "TKO", 4, 6, TH),
      bout(3, "2022-07-28", "Thi Thanh Hao Nguyen", "L", "UD", 4, 4, { location: "VSP Gym, Ho Chi Minh City, Vietnam", country: "VN" }),
      bout(2, "2022-07-16", "Pam McClelland", "L", "MD", 6, 6, AU("The Snakepit Stadium, Wollongong"), "For vacant ANBF New South Wales super featherweight title"),
      bout(1, "2021-12-11", "Sarah Watt", "W", "UD", 6, 6, AU("Bankstown City Paceway, Condell Park")),
    ],
  },
};
