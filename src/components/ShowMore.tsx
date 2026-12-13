"use client";
import { Children, useState, type ReactNode } from "react";

/** Shows the first `limit` items; a button reveals the rest (and hides them again). */
export function ShowMore({ children, limit, more, less, className = "" }: { children: ReactNode; limit: number; more: string; less: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const items = Children.toArray(children);
  return (
    <>
      <div className={className}>{open ? items : items.slice(0, limit)}</div>
      {items.length > limit && (
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={() => setOpen(!open)}
            className="rounded-lg border border-line px-5 py-2.5 text-sm font-bold uppercase tracking-wider text-mute hover:border-mute hover:text-white"
          >
            {open ? `${less} ▴` : `${more.replace("{n}", String(items.length - limit))} ▾`}
          </button>
        </div>
      )}
    </>
  );
}
