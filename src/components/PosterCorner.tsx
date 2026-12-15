import Link from "@/components/Link";
import { Belts, asset, flag } from "@/components/ui";
import type { OrgCode } from "@/data/seed";

/**
 * One corner of a fight poster: the fighter's photo (or their initial), the corner's colour rising from the floor,
 * first name small and surname big. Used by the home-page main event and the compare page. Works on server and client.
 */
export function PosterCorner({ name, image, country, rec, titles = [], undisputed, side, href }: {
  name: string;
  image?: string | null;
  country?: string | null;
  rec?: string | null;
  titles?: OrgCode[];
  undisputed: string;
  side: "red" | "blue";
  href?: string;
}) {
  const parts = name.split(" ");
  const last = parts.length > 1 ? parts.slice(-1)[0] : name;
  const first = parts.length > 1 ? parts.slice(0, -1).join(" ") : "";
  const red = side === "red";
  const body = (
    <>
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={asset(image)}
          alt=""
          className={`absolute inset-0 h-full w-full object-cover object-top [mask-image:linear-gradient(to_bottom,black_45%,transparent_92%)] lg:w-[46%] ${red ? "lg:[mask-image:linear-gradient(to_right,black_55%,transparent)]" : "lg:left-auto lg:right-0 lg:[mask-image:linear-gradient(to_left,black_55%,transparent)]"}`}
        />
      ) : (
        // no free photo of this fighter: their initial stands in, like a poster printed without a picture
        <span aria-hidden className={`absolute top-2 font-display text-[8rem] leading-none text-canvas/[0.06] sm:text-[12rem] ${red ? "left-4" : "right-4"}`}>
          {last[0]}
        </span>
      )}
      {/* the corner's colour rises from the floor of the poster */}
      <div className={`absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t ${red ? "from-blood/35" : "from-corner-blue/35"} to-transparent`} />
      <div className={`relative flex h-full flex-col justify-end p-4 sm:p-5 md:px-8 md:py-6 ${red ? "items-start text-left lg:items-end lg:pr-16 lg:text-right" : "items-end text-right lg:items-start lg:pl-16 lg:text-left"}`}>
        {first && <span className="text-sm font-semibold sm:text-lg">{first}</span>}
        <span className="font-display text-3xl uppercase leading-[0.9] [overflow-wrap:anywhere] sm:text-5xl lg:text-6xl">{last}</span>
        {rec && (
          <span className={`mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm tabular ${red ? "lg:justify-end" : "justify-end lg:justify-start"}`}>
            {flag(country)} {rec}
            {titles.length > 0 && <span className="hidden sm:inline-block"><Belts titles={titles} undisputed={undisputed} /></span>}
          </span>
        )}
      </div>
    </>
  );
  const cls = "group relative block min-h-[13rem] overflow-hidden sm:min-h-[16rem] lg:min-h-[18rem]";
  return href ? <Link href={href} className={cls} aria-label={name}>{body}</Link> : <div className={cls}>{body}</div>;
}
