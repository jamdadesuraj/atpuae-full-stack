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
const localizedPartial = (label: string, min = 2) =>
  localized(label, min).partial().optional();

const statusEnum = z.enum(["active", "inactive"]);

// form-data sends booleans as strings
const boolish = z.union([
  z.boolean(),
  z.enum(["true", "false"]).transform((v) => v === "true"),
]);

export const servicesSchema = z.object({
  title: localized("Title"),
  subTitle: localized("Sub-title"),
  shortDesc: localized("Short description"),
  desc: localized("Description"),
  HangingImages: z.array(z.string()).min(1, "Hanging images are required"),
  SliderImages: z.array(z.string()).min(1, "Slider images are required"),
  status: statusEnum.optional(),
});

export const servicesUpdateSchema = z.object({
  title: localizedPartial("Title"),
  subTitle: localizedPartial("Sub-title"),
  shortDesc: localizedPartial("Short description"),
  desc: localizedPartial("Description"),
  HangingImages: z.array(z.string()).min(1).optional(),
  SliderImages: z.array(z.string()).min(1).optional(),
  status: statusEnum.optional(),
  isDeleted: boolish.optional(),
});
