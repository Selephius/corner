import { WEIGHT_CLASSES } from "@/data/seed";

export const divisionName = (slug: string) =>
  slug === "p4p" ? "Pound-for-Pound" : WEIGHT_CLASSES.find((w) => w.slug === slug)?.name ?? slug;
