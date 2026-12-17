import View, { myListMeta } from "@/views/MyList";

export const metadata = myListMeta("en");

export default function Page() {
  return <View locale={"en"} />;
}
