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
const partialLocalized = (label: string, min = 2) =>
  localized(label, min).partial().optional();

const statusEnum = z.enum(["active", "inactive"]);

const tag = z.object({ name: localized("Tag", 1) });

const amenity = z.object({
  name: localized("Amenity name", 1),
  img: localized("Amenity image", 1),
});

const numberOfUnits = z.object({
  label: localized("Units label", 1),
  count: localized("Units count", 1),
});

const availableUnit = z.object({
  Community: localized("Community", 1),
  PropertyName: localized("Property name", 1),
  UnitType: localized("Unit type", 1),
  View: localized("View", 1),
  UnitCode: localized("Unit code", 1),
  Bedroom: localized("Bedroom", 1),
  Status: z.enum(["Available", "Reserved", "Sold"]),
});

export const projectSchema = z.object({
  title: localized("Title"),
  subTitle: localized("Sub-title"),
  brandName: localized("Brand name"),
  shortDesc: localized("Short description"),
  desc: localized("Description"),

  tags: z.array(tag).default([]),
  amenities: z.array(amenity).default([]),
  numberofUnits: z.array(numberOfUnits).default([]),
  avalibleUnits: z.array(availableUnit).default([]),

  img: z.string().min(1, "Image is required"),
  logo: z.string().min(1, "Logo is required"),
  video: z.string().min(1, "Video is required"),

  status: statusEnum.optional(),
});

export const projectUpdateSchema = z.object({
  title: partialLocalized("Title"),
  subTitle: partialLocalized("Sub-title"),
  brandName: partialLocalized("Brand name"),
  shortDesc: partialLocalized("Short description"),
  desc: partialLocalized("Description"),

  // arrays are replaced as a whole, so every item must be complete
  tags: z.array(tag).optional(),
  amenities: z.array(amenity).optional(),
  numberofUnits: z.array(numberOfUnits).optional(),
  avalibleUnits: z.array(availableUnit).optional(),

  img: z.string().optional(),
  logo: z.string().optional(),
  video: z.string().optional(),

  status: statusEnum.optional(),
  isDeleted: z.boolean().optional(),
});
