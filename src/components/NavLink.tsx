"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Link from "@/components/Link";

/** Main-menu link that marks the section the visitor is in (aria-current + highlight). */
export function NavLink({ href, section, className, activeClassName, children }: {
  href: string;
  /** first path segment this item stands for, e.g. "/rankings" */
  section: string;
  className: string;
  activeClassName: string;
  children: React.ReactNode;
}) {
  const path = (usePathname() ?? "/").replace(/^\/(cs|pl|de)(?=\/|$)/, "") || "/";
  const active = path === section || path.startsWith(section + "/");
  const ref = useRef<HTMLAnchorElement>(null);

  // the phone menu scrolls sideways: bring the current item into view without moving the page
  useEffect(() => {
    const el = ref.current, bar = el?.parentElement;
    if (!active || !el || !bar || bar.scrollWidth <= bar.clientWidth) return;
    if (el.offsetLeft + el.offsetWidth > bar.scrollLeft + bar.clientWidth - 40) bar.scrollLeft = el.offsetLeft - 8;
  }, [active]);

  return (
    <Link ref={ref} href={href} aria-current={active ? "page" : undefined} className={`${className} ${active ? activeClassName : ""}`}>
      {children}
    </Link>
  );
}
