# CORNER.

World boxing ratings & rankings — Next.js 16 · TypeScript · Tailwind 4 · TanStack Table · Recharts · Supabase (PostgreSQL).

> **Data:** fighter records, bios, titles and photos are imported from English Wikipedia / Wikimedia Commons
> (`npm run import:wiki` → `src/data/wiki.json`, `public/img/fighters/`). Text is CC BY-SA 4.0; each photo keeps its own
> licence and is credited on the profile. Roster = `src/data/seed.ts` + every current WBA/WBC/IBF/WBO champion (men & women)
> + legends (`src/data/legends.ts`) + contenders: everyone tracked fighters met in the last 3 years who has an article,
> 10+ bouts and a fight in the last 18 months. The importer validates the data and refuses to write a broken import.

## Run

```bash
npm install
npm run dev        # http://localhost:3000
```

## Deploy

**Cloudflare Workers** (primary): Workers & Pages → Create application → Import a repository → `Selephius/corner`
- Build command: `npm run build` · Deploy command: `npx wrangler deploy`
- `wrangler.jsonc` serves the static export in `out/` as Worker static assets. Node version from `.nvmrc` (22).

**GitHub Pages** (mirror): `.github/workflows/pages.yml` builds with `PAGES_BASE_PATH=/corner` on every push to `main`.

**Automation:** `ci.yml` typechecks and builds every pull request; `refresh-data.yml` re-imports Wikipedia every Monday
(05:17 UTC, or by hand from the Actions tab), rebuilds, and commits `wiki.json` to `main` if anything changed.

## Structure

| Path | What |
|---|---|
| `src/lib/rating/glicko2.ts` | Glicko-2 + boxing modifiers (KO ×1.15, UD ×1.0, SD/MD ×0.85, inactivity → RD grows, move-up carry 88%) |
| `scripts/import-wikipedia.mjs` | Wikipedia/Commons importer (polite, cached, retries on rate limits) |
| `src/lib/data.ts` | Data layer: replays every career bout from `wiki.json` through the rating engine and exposes rankings, movers, champions, compare. **Swap this for Supabase queries** and the pages stay as they are. |
| `src/i18n/` | 4 languages (en, cs, pl, de); add one by copying a file in `messages/` and listing it in `config.ts`. `messages/en.ts` is the source; every other file must have the same keys (TypeScript enforces it). English is served at the root, the others under `/<code>/`. |
| `scripts/import-stories.mjs` | Fighter stories of a similar length (lead + following sections, ~1700–2300 characters) from the English, Czech, Polish and German Wikipedias → `src/data/stories.json` |
| `src/views/` | Page components shared by every language; `src/app/(en)/…` and `src/app/[locale]/…` are thin routes that render them. |
| `src/app/` | Routes: `/`, `/rankings/[division]`, `/fighters/[slug]`, `/compare?a=&b=`, `/matchups` (most wanted fights), `/legends`, `/methodology`, `sitemap.xml` (with hreflang), `robots.txt`, `/og/<slug>.png` share cards, `/data/search.json` |
| `/organizations` | The four sanctioning bodies (WBA, WBC, IBF, WBO) and their champions; `ORGANIZATIONS` in `src/data/seed.ts` |
| `src/components/` | Logo, ⌘K search, rankings table (filters: region, prospects ≤25, champions), rating chart |
| `supabase/migrations/0001_init.sql` | Full schema: fighters, aliases, events, bouts, judges' scores, titles/reigns, rating history, snapshots, user predictions/rankings, `pg_trgm` search, W-L-D trigger, inactivity job, RLS |

## Next steps
1. Supabase project (needs the owner's project URL and anon key) → run the migration → import data → implement `data.ts` against it.
2. Watchlist, community predictions and a simple admin form for entering results (after Supabase).
3. More free photos for well-known fighters (Commons via the "Fill missing photos" workflow).

## Rating model checks

`npm run eval:rating` replays every past bout and scores the predictions made from pre-fight ratings
(log loss, accuracy, calibration). All tunable numbers are in `src/lib/rating/params.ts`.
