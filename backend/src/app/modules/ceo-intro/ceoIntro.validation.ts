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

// files (ceoImg, bgImg, video) come from req.files, not from the body, so they are not validated here
export const CEOIntroSchema = z.object({
  title: localized("Title"),
  subTitle: localized("Sub title"),
  highlightText: localized("Highlight text"),
  shortDesc: localized("Short description"),
  desc: localized("Description"),
  quote: localized("Quote"),
  ceoName: localized("CEO name"),
  designation: localized("Designation"),
  presentLabel: localized("Present label"),
  locations: z
    .array(localized("Location"))
    .min(1, "At least one location is required"),
});

// updates: any field can be left out, but a field that is sent needs both languages
// (locations replaces the whole list)
export const CEOIntroUpdateSchema = CEOIntroSchema.partial();
