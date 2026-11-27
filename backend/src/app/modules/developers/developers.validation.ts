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

const partialLocalized = (label: string, min = 2) =>
  z
    .object({
      en: z
        .string()
        .trim()
        .min(min, `${label} (English) is too short`)
        .optional(),
      ar: z
        .string()
        .trim()
        .min(min, `${label} (Arabic) is too short`)
        .optional(),
    })
    .optional();

const statusEnum = z.enum(["active", "inactive"]);

export const developerSchema = z.object({
  developerName: localized("Title"),
  shortDesc: localized("Short description"),
  img: z.string().optional(),
  status: statusEnum.optional(),
});

export const developerUpdateSchema = z.object({
  developerName: partialLocalized("Title"),
  shortDesc: partialLocalized("Short description"),
  img: z.string().optional(),
  status: statusEnum.optional(),
});
