import type { MetadataRoute } from "next";
import { AS_OF, ORGANIZATIONS, getFighters, rankingKeys } from "@/lib/data";

export const dynamic = "force-static";

import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date(AS_OF);
  const paths = [
    "/",
    "/rankings/",
    ...rankingKeys().map((k) => `/rankings/${k}/`),
    "/organizations/",
    ...ORGANIZATIONS.map((o) => `/organizations/${o.code.toLowerCase()}/`),
    "/matchups/",
    "/legends/",
    "/compare/",
    "/methodology/",
    ...getFighters().map((f) => `/fighters/${f.slug}/`),
  ];
  return paths.map((p) => ({ url: SITE_URL + p, lastModified }));
}
