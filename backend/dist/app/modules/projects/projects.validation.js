"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.projectUpdateSchema = exports.projectSchema = void 0;
const zod_1 = require("zod");
const localized = (label, min = 2) => zod_1.z.object({
    en: zod_1.z
        .string()
        .trim()
        .min(min, `${label} (English) must be at least ${min} characters`),
    ar: zod_1.z
        .string()
        .trim()
        .min(min, `${label} (Arabic) must be at least ${min} characters`),
});
// updates: either language can be sent alone
const partialLocalized = (label, min = 2) => localized(label, min).partial().optional();
const statusEnum = zod_1.z.enum(["active", "inactive"]);
const tag = zod_1.z.object({ name: localized("Tag", 1) });
const amenity = zod_1.z.object({
    name: localized("Amenity name", 1),
    img: localized("Amenity image", 1),
});
const numberOfUnits = zod_1.z.object({
    label: localized("Units label", 1),
    count: localized("Units count", 1),
});
const availableUnit = zod_1.z.object({
    Community: localized("Community", 1),
    PropertyName: localized("Property name", 1),
    UnitType: localized("Unit type", 1),
    View: localized("View", 1),
    UnitCode: localized("Unit code", 1),
    Bedroom: localized("Bedroom", 1),
    Status: zod_1.z.enum(["Available", "Reserved", "Sold"]),
});
exports.projectSchema = zod_1.z.object({
    title: localized("Title"),
    subTitle: localized("Sub-title"),
    brandName: localized("Brand name"),
    shortDesc: localized("Short description"),
    desc: localized("Description"),
    tags: zod_1.z.array(tag).default([]),
    amenities: zod_1.z.array(amenity).default([]),
    numberofUnits: zod_1.z.array(numberOfUnits).default([]),
    avalibleUnits: zod_1.z.array(availableUnit).default([]),
    img: zod_1.z.string().min(1, "Image is required"),
    logo: zod_1.z.string().min(1, "Logo is required"),
    video: zod_1.z.string().min(1, "Video is required"),
    status: statusEnum.optional(),
});
exports.projectUpdateSchema = zod_1.z.object({
    title: partialLocalized("Title"),
    subTitle: partialLocalized("Sub-title"),
    brandName: partialLocalized("Brand name"),
    shortDesc: partialLocalized("Short description"),
    desc: partialLocalized("Description"),
    // arrays are replaced as a whole, so every item must be complete
    tags: zod_1.z.array(tag).optional(),
    amenities: zod_1.z.array(amenity).optional(),
    numberofUnits: zod_1.z.array(numberOfUnits).optional(),
    avalibleUnits: zod_1.z.array(availableUnit).optional(),
    img: zod_1.z.string().optional(),
    logo: zod_1.z.string().optional(),
    video: zod_1.z.string().optional(),
    status: statusEnum.optional(),
    isDeleted: zod_1.z.boolean().optional(),
});
