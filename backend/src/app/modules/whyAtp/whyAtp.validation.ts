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

const pointSchema = z.object({
  icon: z.string().trim().min(1, "Point icon is required"),
  title: localized("Point title"),
  desc: localized("Point description"),
});

export const WhyAtpSchema = z.object({
  badgeText: localized("Badge text"),
  heading: localized("Heading"),
  desc: localized("Description"),
  points: z.array(pointSchema).min(1, "At least one point is required"),
});

export const WhyAtpUpdateSchema = WhyAtpSchema.partial();
