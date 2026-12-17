import View, { legalMeta } from "@/views/Legal";

export const metadata = legalMeta("en", "terms");

export default function Page() {
  return <View locale={"en"} page="terms" />;
}
