import View, { organizationMeta, organizationParams } from "@/views/Organization";

export const generateStaticParams = organizationParams;
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return organizationMeta("en", code);
}

export default async function Page({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return <View locale={"en"} code={code} />;
}
