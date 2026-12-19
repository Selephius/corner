import View, { fightMeta, fightParams } from "@/views/Fight";

export const generateStaticParams = fightParams;
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ pair: string }> }) {
  const { pair } = await params;
  return fightMeta("en", pair);
}

export default async function Page({ params }: { params: Promise<{ pair: string }> }) {
  const { pair } = await params;
  return <View locale="en" pair={pair} />;
}
