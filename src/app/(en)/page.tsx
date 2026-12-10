import View from "@/views/Home";
import { alternates } from "@/i18n";

export const metadata = { alternates: alternates("en", "/") };

export default function Page() {
  return <View locale={"en"} />;
}
