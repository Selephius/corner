import View, { rankingsMeta, rankingsParams } from "@/views/Rankings";

export const generateStaticParams = rankingsParams;
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ division: string }> }) {
  const { division } = await params;
  return rankingsMeta("en", division);
}

export default async function Page({ params }: { params: Promise<{ division: string }> }) {
  const { division } = await params;
  return <View locale={"en"} division={division} />;
}
