// Search palette data, fetched by the client only when the palette opens.
import { searchData } from "@/lib/data";

export const dynamic = "force-static";

export function GET() {
  return Response.json(searchData());
}
