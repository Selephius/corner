"use client";
import { useEffect, useState } from "react";
import { useLocale } from "@/i18n/client";

/** "tomorrow", "in 5 days": counted in the visitor's browser, since the page is built once a week. */
export function DaysUntil({ iso, className }: { iso: string; className?: string }) {
  const locale = useLocale();
  const [text, setText] = useState("");
  useEffect(() => {
    const today = new Date();
    const start = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
    const days = Math.round((Date.parse(`${iso}T00:00:00Z`) - start) / 86400000);
    if (days < 0 || days > 60) return;
    setText(new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(days, "day"));
  }, [iso, locale]);
  return text ? <span className={className}>{text}</span> : null;
}
