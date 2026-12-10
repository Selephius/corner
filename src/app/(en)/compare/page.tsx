import View, { compareMeta } from "@/views/Compare";

export const metadata = compareMeta("en");

export default function Page() {
  return <View locale={"en"} />;
}
