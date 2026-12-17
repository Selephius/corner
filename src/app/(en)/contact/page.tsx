import View, { legalMeta } from "@/views/Legal";

export const metadata = legalMeta("en", "contact");

export default function Page() {
  return <View locale={"en"} page="contact" />;
}
