import View, { organizationsMeta } from "@/views/Organizations";

export const metadata = organizationsMeta("en");

export default function Page() {
  return <View locale={"en"} />;
}
