export const SITE_URL = process.env.SITE_URL || "https://corner.selephius12.workers.dev";
/** Google Search Console "HTML tag" code (the content="…" value). Empty = no meta tag. */
export const GOOGLE_SITE_VERIFICATION = "";
/** Public place where visitors report mistakes (the site has no backend for a form). */
export const CONTACT_URL = "https://github.com/Selephius/corner/issues/new";
/** Date the privacy and terms texts were last changed. */
export const LEGAL_UPDATED = "2026-12-19";
/** Supabase project (accounts, watchlist, fight picks). Both values are public by design: the publishable key
 *  only opens what the row-level-security rules allow. Never put a secret / service_role key here. */
export const SUPABASE_URL = "https://jsfjaccjqpzqjnguckbz.supabase.co";
export const SUPABASE_KEY = "sb_publishable_QQfmfsW789-pfsZJdG9hqw_t0zHhkrv";
/** Google sign-in: switch on once the owner has enabled the Google provider in Supabase (Auth → Providers).
 *  Until then the button shows only with ?google=1 in the address, for testing on a preview. */
export const GOOGLE_SIGN_IN = false;

/**
 * The fight pushed to the top of the home page (poster with "Big fight", countdown and the fan vote) until it is over;
 * null = the poster shows the next main event. Slugs of both fighters and the date from the schedule (upcoming.json).
 */
export const FEATURED_FIGHT: { date: string; a: string; b: string } | null = { date: "2027-02-06", a: "ryan-garcia", b: "teofimo-lopez" };
