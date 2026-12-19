import type { MetadataRoute } from "next";
import { AS_OF, ORGANIZATIONS, getFighters, rankingKeys } from "@/lib/data";

export const dynamic = "force-static";

import { SITE_URL } from "@/lib/site";
import { getFightPages } from "@/lib/fights";
import { LOCALES, localePath } from "@/i18n/config";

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
    "/special-belts/",
    "/upcoming/",
    "/compare/",
    "/methodology/",
    "/privacy/",
    "/terms/",
    "/contact/",
    ...getFightPages().map((f) => `/fight/${f.key}/`),
    ...getFighters().map((f) => `/fighters/${f.slug}/`),
  ];
  // one entry per page, with every language version listed as an alternate (hreflang)
  return paths.map((p) => ({
    url: SITE_URL + p,
    lastModified,
    alternates: { languages: Object.fromEntries(LOCALES.map((l) => [l, SITE_URL + localePath(l, p)])) },
  }));
}
