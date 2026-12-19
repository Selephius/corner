"use client";
import { useState } from "react";
import { useI18n } from "@/i18n/client";

/** "Share": the phone's share sheet where there is one, otherwise the link goes to the clipboard. `path` = page to share (default: this one). */
export function ShareButton({ title, path, className = "" }: { title: string; path?: string; className?: string }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  async function share() {
    const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
    const url = path ? `${location.origin}${base}${path}` : `${location.origin}${location.pathname}${location.search}`;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch (e) {
        if ((e as Error).name === "AbortError") return; // closed the sheet
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      prompt(t.share.button, url);
    }
  }
  return (
    <button
      type="button"
      onClick={share}
      className={`inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-sm font-semibold hover:border-canvas hover:text-white ${className}`}
    >
      <svg aria-hidden viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7" />
        <path d="M12 3v12" />
        <path d="m7 8 5-5 5 5" />
      </svg>
      <span role="status" aria-live="polite">{copied ? t.share.copied : t.share.button}</span>
    </button>
  );
}
