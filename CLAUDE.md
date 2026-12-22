# CORNER. — notes for Claude

World boxing ratings site: Next.js 16 static export (`output: "export"`), React 19, Tailwind 4, Glicko-2 ratings
computed at build time. README.md has the full structure; this file holds the rules and the traps.

The owner writes in Czech: answer in Czech, short and plain, no jargon. They review on GitHub in the browser
and do not run commands themselves.

## Workflow

- Work on a branch (usually `claude/more-photos`), never push to `main`. The owner merges through
  `https://github.com/Selephius/corner/compare/main...<branch>` ("Create pull request" → "Merge"). Give that link
  when work is ready. Don't open pull requests unless asked.
- Before starting, `git fetch` and merge `origin/main`: the weekly data bot and the owner (via the GitHub web UI)
  both commit to `main`. After the owner merges, fast-forward the work branch to `main` and push it, so the branch
  holds no stale history.
- Every push to a non-`main` branch is built by Cloudflare Workers Builds as a preview (not live):
  `https://<branch-with-dashes>-corner.selephius12.workers.dev`, e.g. `claude/more-photos` →
  https://claude-more-photos-corner.selephius12.workers.dev (ready a few minutes after the push). Send the owner this
  link to look before merging.
- Cloudflare Workers uploads at most 20,000 files. `public/.assetsignore` leaves out Next's `__next.*.txt` prefetch
  files and, since 1,310 fighters, `pl/` and `de/` `fighters/*/index.txt` (those pages then load in full; ~13,000 files
  remain, ~10 per fighter). Next step if needed: the `cs/` ones too. Check with
  `find out -type f ! -name '__next.*' | wc -l` minus the ignored ones.
- Pushing `main` deploys automatically: GitHub Pages (https://selephius.github.io/corner/, base path `/corner`)
  and Cloudflare Workers (https://corner.selephius12.workers.dev/, a few minutes later).
- Commit everything you change; leave no untracked files. Never put model names in commits or code.

## Check before saying "done"

1. `npm run build` (runs `copy-flags` + `thumbs` first) must exit 0. `npx tsc --noEmit` for a quick check.
2. Serve `out/` (`python3 -m http.server 8123` inside `out/`) and look with Playwright (preinstalled):
   phone 375 px and desktop 1280 px, Czech pages (`/cs/...`) as well as English.
3. No horizontal overflow (`document.documentElement.scrollWidth - innerWidth` must be 0) at 320/375/768/1280,
   no failed requests.

## Content rules

- **Fighter photos**: only freely licensed (CC / public domain) from Wikimedia Commons, with author and licence
  credited ("Zdroj fotky ⓘ" toggle on the profile). Never take photos from other websites.
- **Special belt photos**: from wbcboxing.com, credited "Foto: WBC" with a link to the source — agreed with the
  owner; remove if WBC objects.
- **Languages**: en (served at the root), cs, pl, de (`/<code>/`). `src/i18n/messages/en.ts` is the source; every
  key must exist in all four files (TypeScript enforces it). New UI text = all four languages.
- **Keep it clean**: the owner does not want visitors overwhelmed. Short lists with "Zobrazit další" (`ShowMore`),
  long text behind `<details>`, no statistics jargon (no ±RD), compact on phones.

## Look ("fight poster" direction, agreed with the owner)

- Colours in `src/app/globals.css`: arena blue background (`ink`), ring-canvas text (`canvas`); red (`blood`) and
  blue (`corner-blue`) mean the two corners (first-named fighter / opponent) — use them for that, not as decoration;
  gold for titles. Organisation colours (WBA/WBC/IBF/WBO) stay their own.
- Type: Big Shoulders (800) for headings and big numbers, Libre Franklin for text (chosen to avoid the "AI look"). No tracked ALL-CAPS labels, no arrows after links.
- Sections sit on the page under a hairline (`Card` in `ui.tsx`, `Section` on the home page), not in boxes.
  Boxes only for real objects with a picture (belts, legends, organisations).
- Home opens with the next main event as a poster (`MainEvent.tsx`); keep it compact.
  `FEATURED_FIGHT` in `site.ts` pushes one fight onto it ("Big fight" + countdown + fan vote) until it is over; `null` = off.

## Data and automation

- `src/data/wiki.json`, `stories.json`, `upcoming.json`, `public/img/fighters/`, `public/thumbs/` are written by
  scripts — edit the scripts, not the generated data (except one-off fixes).
- **Weekly data refresh** (`.github/workflows/refresh-data.yml`, Mondays, or "Run workflow" by hand: takes hours)
  re-imports Wikipedia, missing photos, the ESPN fight schedule and stories, builds, and commits to `main`.
  The whole job may run 350 min. The Wikipedia step stops after `WIKI_MINUTES` (160): fighters on the schedule and with recent
  bouts go first, the rest keep last week's data. Schedule, corrections and stories (`STORIES_MINUTES` 40) come next; the photo steps run last, capped
  (`FILL_MINUTES` / `UPGRADE_MINUTES` 40) and `continue-on-error`, so slow photos can never stop the data being committed
  (Dec 2026: runs timed out in the Wikipedia, photo and then the stories step).
  Do not add a daily or more frequent auto-pushing workflow (it was refused before).
- Wikipedia/Commons rate-limit hard (429). Scripts cache in `.wiki-cache/`; don't run full imports locally
  for long — let the weekly workflow do it.
- Network from scripts locally: `NODE_USE_ENV_PROXY=1 NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt node scripts/...`.
  Use a generic User-Agent; never send the owner's e-mail or name to outside services.
- Group photos from Commons: crop the stored JPG to the fighter (`public/img/fighters/<slug>.jpg`), then
  `node scripts/thumbs.mjs`. The refresh only downloads photos that are missing, so the crop stays.
- Wikimedia rate-limits this environment's shared IP hard: big thumbnails and uncached originals on
  upload.wikimedia.org answer 429 for minutes. For photo work, run the "Fill missing photos" workflow on the work
  branch instead (`gh workflow run fill-photos.yml -R Selephius/corner --ref claude/more-photos`); it commits back
  to that branch. Don't commit `src/data/wiki.json` / `notable.json` while it runs (its rebase would conflict): cancel it first.
- Name not found? Full-text search still works when the API is throttled: `https://en.wikipedia.org/w/index.php?search=<name>&fulltext=1`
  (Wikipedia may spell it differently, e.g. "Děkýš"). The fighter's own spelling goes in `NAME_OVERRIDE` in `import-wikipedia.mjs`.
- Locally Wikipedia throttles imports to ~1 fighter per few minutes: run anything bigger than a handful on GitHub.
- When the API is throttled, plain article HTML (`https://en.wikipedia.org/wiki/<Title>`) usually still loads. That
  HTML wraps sections in `<section>`: walk `$("h2, h3, table")` in document order; table cells often link a flag before the name.
- Partial import: `node scripts/import-wikipedia.mjs <slug> …` refreshes only those fighters and keeps the rest.
- More fighters: `src/data/extras.ts` (`EXTRAS`: opponents the owner asked for; `TOP25`: the owner's top-25 lists per division,
  added only with an article of a boxer active in the last two years) and `src/data/notable.json` (notable opponents found by
  `import-wikipedia.mjs --notable`: 10+ bouts and a free photo, a world title or 1500+ monthly views; `rejected` remembers what
  was checked). Run it on GitHub: `gh workflow run fill-photos.yml -R Selephius/corner --ref claude/more-photos -f notable=true`
  (~5 h, stops in time and the next run carries on). Fighters with no Wikipedia article can't be added (bouts come from it).
  Stopped by the owner at 1,659 fighters (Dec 2026, ~2,700 candidates left; each batch adds ~350 and new opponents). Run more only
  when asked, and watch the Cloudflare file limit. Old-timers' Wikipedia tables are often partial (record < infobox): known, left as is.
- Photos: `upgrade-photos.mjs` swaps small photos for 1200 px versions of the same Commons file (skips hand-cropped
  ones); `fill-photos.mjs` also tries other-language Wikipedias and the fighter's Commons category.
- Hand-picked photos: `scripts/photo-candidates.mjs "Name" …` lists Commons + Openverse files (prefix `~` for a loose
  Openverse-only search); `scripts/set-photo.mjs slug=File:Name.jpg …` (`--preview` = don't publish) saves one with credit.
  Run both on GitHub via `fill-photos.yml` inputs `candidates`, `photos`, `preview` (previews are printed as base64 in the
  run log, because artifact downloads are blocked here). Checked Dec 2026, no free photo exists (deleted from Commons or only
  namesakes): Espinoza, Bam Rodriguez, Simsri, Fundora, Cacace, Paro, Muratalla, Catterall, Ricardo López, Whitaker, Opetaia,
  Yabuki, Sergio Mendoza, Olascuaga, CP Freshmart, F. Rodríguez Jr., Teraji, Moloney, Malajika, Nakatani, Takuma Inoue,
  Petch, C. Medina, S. Hernandez, Casimero, Cardenas, Goodman, Nery, G. A. Russell, B. Figueroa, L. A. Lopez, Ball,
  Carrington, Garner, Navarrete, Gholam, Charlo, Lamati, Joe Smith Jr. Don't search again unless something new appears;
  the next step is asking the fighters' teams for a CC BY photo.

## Code map (the parts that bite)

- `src/views/*` are the pages; `src/app/(en)/` and `src/app/[locale]/` are thin routes rendering them.
- `src/lib/data.ts` replays all bouts through `src/lib/rating/glicko2.ts` at build time.
- **Rating settings** all live in `src/lib/rating/params.ts`; home ground and age (`src/lib/rating/edge.ts`) shift the expected
  result in the replay and every prediction on the site, never the stored rating. Before changing any rating rule or number,
  run `npm run eval:rating` (replays every bout, scores predictions made from pre-fight ratings; add variants as JSON,
  e.g. `node scripts/eval-rating.mjs '{"homeEdge":30}'`) and keep the change only if log loss drops both before and after
  2019. Tuned Dec 2026: 63 % → 69 % right calls on 566 bouts. Update the Methodology texts (all 4 languages) with it.
  The core update matches Glickman's Glicko-2 paper (worked example 1464.06 / 151.52 reproduced); each bout is its own
  rating period, inactivity grows RD by `rdGrowthPerMonth`, start 1400 / 300.
- Import links from `@/components/Link` (no prefetch), not `next/link`.
- Images: `thumb(src, "s" | "p" | "belts")` and `asset()` in `src/components/ui.tsx` (base path aware).
- Flags: `flag(code)` in `ui.tsx`; withdrawn codes (DD, CS, YU, SU, …) are mapped to today's countries.
- Fight locations: `place(text, locale)` in `src/lib/places.ts` translates countries, US states and big cities.
- Bout notes and title names (English from Wikipedia): `boutNote()` / `titleName()` in `src/lib/notes.ts` rebuild the usual
  shapes ("Retained WBO cruiserweight title") in cs/pl/de (~70 %); anything else stays English. `tvName()` translates "and" in broadcasters.
- Upcoming fights: `scripts/import-upcoming.mjs` (ESPN) → `src/lib/upcoming.ts`; `HidePast` hides past cards
  in the browser so the static page stays correct between rebuilds. The page is a date timeline (`views/Upcoming.tsx`,
  `DaysUntil` counts days in the browser) with an overview list on wide screens.
- Profile record (`RecordTable.tsx`): five-year periods (newest open) over 15 bouts, filters wins / losses / title fights.
  Rankings table (`RankingsTable.tsx`): top 5 large, 15 shown then "places 16–25", filters behind a button on phones.
- Site check that worked (Dec 2026): scan every `out/**/index.html` for internal hrefs without a file, then Playwright over
  the main pages × 4 languages × 320/375/768/1280 (overflow, JS errors, 4xx, images without alt, one h1). An overflow whose
  element rect looks fine is text wider than its box: look for `scrollWidth > clientWidth` (long German words).
- World titles = `WORLD_TITLE` minus `SECONDARY` in `data.ts`; a new regional belt name ("WBO Global", "WBA Fedelatin") goes
  into `SECONDARY`, else it counts as a world title (rating stakes, "world title fights" reason). Bout divisions come from
  `divisionInText()` in the importer (hyphens normalised).
- Rankings (`getRankings` in `data.ts`): rating order, head-to-head swaps within `H2H_MARGIN`, only `rd <= MAX_RD`, a comeback after
  `COMEBACK_YEARS` counts from the 2nd bout back, Wikipedia "former professional boxer" = retired. Belt holders: `getBeltHolders`.
- Fight predictions: `src/lib/predict.ts` (win %, how it ends, likely rounds; `candidates()` scores every data-backed
  reason, the favourite gets `reasons`, the underdog `chances`; a new `ReasonKind` needs `predict.reasons.<kind>` in all 4
  languages; no outside analyses or CompuBox stats: not free to use; client-safe), shown by
  `Prediction.tsx` on the compare page and as "Tip:" on fight cards. Model accuracy is counted in `data.ts`
  from pre-fight ratings (`getModelAccuracy()`). Poster corners are shared in `PosterCorner.tsx`.
- Sharing: fight pages `/fight/<a>-vs-<b>/` (`views/Fight.tsx`, list in `lib/fights.ts`: scheduled bouts with both fighters rated
  + top 20 dream fights) = the compare view with the pair fixed. Share cards (1200×630, English for all languages) are built at
  build time: `/og/<slug>.png` (fighter), `/og/fight/<key>.png`, `/og/rankings/<division>.png`; helpers and the site's fonts
  (Fontsource woff, OFL) in `lib/og.ts` + `lib/og-fonts/`. Satori ignores `inset`: give overlays top/left/width/height.
  A fight page vanishes after the bout; `FightFallback` on the 404 page sends old links to `/compare/?a=&b=`.
  `ShareButton` (phone share sheet, else copies the link) sits on profiles, rankings, compare and fight pages.
- Profile story: a story in the page's language (`stories.json`, local Wikipedia) shows as is; otherwise the profile leads with
  the summary from our own data (`t.fighter.auto`) and puts the English Wikipedia text behind a toggle. Record table on phones:
  4 columns, date and place under the opponent's name (no sideways scrolling).
- Main menu: `src/views/Shell.tsx` + `NavLink` (active section). Methodology link lives in the footer.
- European elite titles (EBU, British, Commonwealth only): `scripts/import-regional.mjs` → `src/data/regional.json`
  (EBU and Commonwealth from the official sites boxebu.com / commbc.com, Wikipedia as fallback and for article links; British from Wikipedia),
  types in `src/data/regional.ts`; `regionalTitles(notes)` in `data.ts` spots them in bout notes (ignores "WBO European"
  etc.), title fights move ratings ×`RATING.regionalStakes`. Badges: `RegionalBadges` in `ui.tsx`.
- Privacy / terms / contact: one view `src/views/Legal.tsx`; `site.ts` holds `CONTACT_URL`, `LEGAL_UPDATED`
  (bump when the texts change) and `GOOGLE_SITE_VERIFICATION` (empty until the owner sends the meta-tag code).
- Cloudflare Web Analytics beacon is in `Shell.tsx`; `public/google*.html` is Search Console verification — remove it
  only after the owner has verified the site with the meta tag.
- **Accounts (Supabase)**: project `jsfjaccjqpzqjnguckbz` (URL and *publishable* key are in `src/lib/site.ts`; never put a
  secret / service_role key anywhere). Sign-in by e-mail link, no password. Tables `watchlist` and `picks` (RLS: own rows only;
  the Data API needs explicit grants), public totals through `pick_totals()`; `delete_my_account()` lets users delete themselves.
  SQL to run by hand in the Supabase SQL Editor lives in `supabase/migrations/0002_*.sql` … `0005_*.sql` (`0001` is an old, larger
  plan and is not used). `0005_tipsters.sql`: nicknames (`profiles`, filtered by `blocked_words`, once-a-day change), public
  `tipster_board()` (opt-in, 5+ decided picks), `fight_results` written by a moderator on `/admin` ("Record results", matched from
  the static bout data by `lib/pickMatch.ts`; press it after each weekly refresh), reports and bans. 0002–0005 have been run
  by the owner. Test new SQL on the local Postgres 16 (`/usr/lib/postgresql/16/bin`, as user postgres) with a stub `auth`
  schema (`auth.users`, `auth.uid()` from a setting, roles `anon` / `authenticated`) before handing it over.
  Code: `src/lib/supabase.ts` (library loaded lazily: anonymous visitors never download it), `src/components/Account.tsx`
  (provider, header initial, `WatchButton`, `PickBar`), `/account` = `views/MyList.tsx` + `MyListView.tsx` (pick status
  Čeká/Trefeno/Vedle from the static bout data, matched by date ±2 days and surnames; next fight of followed fighters;
  nickname settings; JSON export; delete asks twice); `TipsterBoard.tsx` under the upcoming fights. Fan picks need only one
  fighter with a profile (e.g. Serrano vs Falzon): the result is read from that fighter's bouts (`pickResults.ts`).
  To check signed-in pages with Playwright, put a fake session in localStorage (`sb-jsfjaccjqpzqjnguckbz-auth-token`,
  `expires_at` far ahead) and answer every `supabase.co` request with `page.route` — never use a real account.
  Auth redirect URLs must be allowed in Supabase → Authentication → URL Configuration (workers.dev, github.io/corner, previews).
  Sign-in e-mails: `supabase/email-templates/*.html` (pasted by the owner into Supabase → Authentication → Emails; subject line
  is in the file's comment). Language = `user_metadata.lang`, sent with `signInWithOtp` and updated to the site language after
  sign-in (`Account.tsx`); test template changes with Go `text/template` (Go is installed).
  Language: everyone starts in English; the switcher saves the choice (`corner-locale`) and English pages then redirect to it.
  Free plan e-mail sending is limited to ~2 per hour: add custom SMTP or Google sign-in before promoting the feature.
- **Fan suggestions** (`supabase/migrations/0004_suggestions.sql`): `SuggestButton` (`components/Suggest.tsx`) on profiles
  (fact / fight / photo / missing boxer, a source link is mandatory, 10 a day per user). Moderator desk `/admin`
  (`AdminView.tsx`, English only, noindex; moderators are rows in `public.admins`). Approved ones are public through
  `approved_suggestions()`; `scripts/import-corrections.mjs` (weekly refresh) writes `src/data/corrections.json` and
  `data.ts` applies **facts** (height, reach, country, date of birth, stance) over the Wikipedia values. Approved fights,
  missing boxers and photos are handled by hand (photos: check the licence and who is in the picture first).
- **Photos from the owner or other sources**: never use a photo without a written licence from its author (Instagram,
  press and agency photos are not free; neither are "royalty-free" stock sites: Shutterstock, Getty, Dreamstime, Magnific).
  Ask for CC BY and credit the author in the "Zdroj ⓘ" toggle.
- Boxers with no Wikipedia article (e.g. Skye Falzon): a `seed.ts` entry + bouts typed by hand in `src/data/manualFighters.ts`
  (merged into `WIKI` in `data/wiki.ts`; an imported article wins) + a story in all 4 languages in `src/data/manualStories.ts`.
  Only facts the owner sends (date, opponent, result, method, round, place) for single fighters; never scrape BoxRec
  (login and bot protection, its terms forbid it, and copying its database wholesale is not allowed in the EU).
  Fighters with no bouts at all are left out of rankings.
- Google sign-in: button in the sign-in dialog, hidden until `GOOGLE_SIGN_IN` in `site.ts` is true (the owner must create a Google
  OAuth client and enable the provider in Supabase → Auth → Providers first); `?google=1` shows it on a preview for testing.
- Not built yet: custom SMTP, picking the method (KO / points) as well as the winner, a rating decay for long layoffs (rankings hide comebacks
  instead), more languages (Spanish is the next one with the most boxing fans).
