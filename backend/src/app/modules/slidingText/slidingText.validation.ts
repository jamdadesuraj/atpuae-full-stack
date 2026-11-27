import { z } from "zod";

const localized = (label: string, min = 2) =>
  z.object({
    en: z
      .string()
      .trim()
      .min(min, `${label} (English) must be at least ${min} characters`),
    ar: z
      .string()
      .trim()
      .min(min, `${label} (Arabic) must be at least ${min} characters`),
  });

// the page always sends the full list, so create and update share one schema
export const SlidingTextSchema = z.object({
  values: z.array(localized("Value")).min(1, "At least one value is required"),
});

export const SlidingTextUpdateSchema = SlidingTextSchema;
