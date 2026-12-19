"use client";
import { useEffect } from "react";

/** A fight page drops out once the bout has happened; a shared link to it then opens the same pair on the compare page. */
export function FightFallback() {
  useEffect(() => {
    const m = location.pathname.match(/^(.*?)\/fight\/([a-z0-9-]+?)-vs-([a-z0-9-]+?)\/?$/);
    if (m) location.replace(`${m[1]}/compare/?a=${m[2]}&b=${m[3]}`);
  }, []);
  return null;
}
