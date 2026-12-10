import View, { rankingsIndexMeta } from "@/views/RankingsIndex";

export const metadata = rankingsIndexMeta("en");

export default function Page() {
  return <View locale={"en"} />;
}
