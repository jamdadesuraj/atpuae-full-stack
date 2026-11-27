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

// updates: either language can be sent alone
const partialLocalized = (label: string) =>
  localized(label).partial().optional();

const valueSchema = z.object({
  title: localized("Value title"),
  desc: localized("Value description"),
});

export const aboutUsSchema = z.object({
  title: localized("Title"),
  subTitle: localized("Sub-title"),
  shortDesc: localized("Description"),
  missionTitle: localized("Our value"),
  missionSubTitle: localized("Our value description"),
  mission: localized("Mission"),
  vision: localized("Vision"),
  highlightsTitle: localized("Highlight text"),
  values: z.array(valueSchema).optional(),
  isDeleted: z.boolean().optional(),
});

export const aboutUsUpdateSchema = z.object({
  title: partialLocalized("Title"),
  subTitle: partialLocalized("Sub-title"),
  shortDesc: partialLocalized("Description"),
  missionTitle: partialLocalized("Our value"),
  missionSubTitle: partialLocalized("Our value description"),
  mission: partialLocalized("Mission"),
  vision: partialLocalized("Vision"),
  highlightsTitle: partialLocalized("Highlight text"),
  values: z.array(valueSchema).optional(),
});
