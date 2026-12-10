import View, { matchupsMeta } from "@/views/Matchups";

export const metadata = matchupsMeta("en");

export default function Page() {
  return <View locale={"en"} />;
}
