import NextLink from "next/link";
import type { ComponentProps } from "react";

/**
 * next/link without prefetching: on a static site every visible link would otherwise
 * download its page's data in the background (about 30 extra requests on the home page).
 * Pages still load fast on click; they are plain static files.
 */
export default function Link(props: ComponentProps<typeof NextLink>) {
  return <NextLink prefetch={false} {...props} />;
}
