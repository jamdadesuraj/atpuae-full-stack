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

// img comes from req.file, so it is not validated here
export const OurTeamSchema = z.object({
  name: localized("Name"),
  designation: localized("Designation"),
  shortDesc: localized("Short description"),
});

// updates: any field can be left out, but a field that is sent needs both languages
export const OurTeamUpdateSchema = OurTeamSchema.partial();
