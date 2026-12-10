import View, { fighterMeta, fighterParams } from "@/views/Fighter";

export const generateStaticParams = fighterParams;
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return fighterMeta("en", slug);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <View locale={"en"} slug={slug} />;
}
