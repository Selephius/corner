import View, { legendsMeta } from "@/views/Legends";

export const metadata = legendsMeta("en");

export default function Page() {
  return <View locale={"en"} />;
}
