// Static per-fighter JSON (used by the client-side compare tool).
import { getFighter, getFighters } from "@/lib/data";

export const dynamic = "force-static";
export const generateStaticParams = () => getFighters().map((f) => ({ file: `${f.slug}.json` }));

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const slug = (await params).file.replace(/\.json$/, "");
  const f = getFighter(slug);
  if (!f) return new Response("Not found", { status: 404 });
  const { story: _s, description: _d, ...rest } = f;
  void _s;
  void _d;
  return Response.json(rest);
}
