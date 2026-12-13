"use client";
import { useEffect } from "react";

/**
 * The site is rebuilt weekly; hide fight cards whose date has passed since the last build.
 * A list with data-fight-max shows only its next N cards (it carries spares for cards that pass).
 */
export function HidePast() {
  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);
    const past = (el: HTMLElement) => (el.dataset.fightDate ?? "") < today;
    document.querySelectorAll<HTMLElement>("[data-fight-date]").forEach((el) => {
      if (past(el)) el.hidden = true;
    });
    document.querySelectorAll<HTMLElement>("[data-fight-max]").forEach((list) => {
      const max = Number(list.dataset.fightMax);
      [...list.querySelectorAll<HTMLElement>("[data-fight-date]")].filter((el) => !past(el)).forEach((el, i) => {
        el.hidden = i >= max;
      });
    });
    document.querySelectorAll<HTMLElement>("[data-fight-month]").forEach((el) => {
      if (!el.querySelector("[data-fight-date]:not([hidden])")) el.hidden = true;
    });
  }, []);
  return null;
}
