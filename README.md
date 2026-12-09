# CORNER.

World boxing ratings & rankings — Next.js 16 · TypeScript · Tailwind 4 · TanStack Table · Recharts · Supabase (PostgreSQL).

> **Demo data:** `src/data/seed.ts` is a small hand-entered dataset (≈40 fighters, 24 notable bouts, frozen at 30 Sep 2025).
> Records and titles are **not verified**, and the schedule fixtures are fictional. Replace it with real data before launch.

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

## Structure

| Path | What |
|---|---|
| `src/lib/rating/glicko2.ts` | Glicko-2 + boxing modifiers (KO ×1.15, UD ×1.0, SD/MD ×0.85, inactivity → RD grows, move-up carry 88%) |
| `src/lib/data.ts` | Data layer: replays all bouts through the rating engine and exposes rankings, movers, champions, compare. **Swap this for Supabase queries** and the pages stay as they are. |
| `src/app/` | Pages: `/`, `/rankings/[division]`, `/fighters/[slug]`, `/compare?a=&b=`, `/schedule`, `/methodology` |
| `/organizations` | The four sanctioning bodies (WBA, WBC, IBF, WBO) and their champions; `ORGANIZATIONS` in `src/data/seed.ts` |
| `src/components/` | Logo, ⌘K search, rankings table (filters: region, prospects ≤25, champions), rating chart |
| `supabase/migrations/0001_init.sql` | Full schema: fighters, aliases, events, bouts, judges' scores, titles/reigns, rating history, snapshots, user predictions/rankings, `pg_trgm` search, W-L-D trigger, inactivity job, RLS |

## Next steps
1. Supabase project → run the migration → import data → implement `data.ts` against it.
2. Admin panel (enter results → recompute ratings → write `rating_history`).
3. Auth + predictions / fan rankings, OG share images (`next/og`), i18n (`next-intl`, `/[locale]` segment).
