"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.servicesUpdateSchema = exports.servicesSchema = void 0;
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
const localizedPartial = (label, min = 2) => localized(label, min).partial().optional();
const statusEnum = zod_1.z.enum(["active", "inactive"]);
// form-data sends booleans as strings
const boolish = zod_1.z.union([
    zod_1.z.boolean(),
    zod_1.z.enum(["true", "false"]).transform((v) => v === "true"),
]);
exports.servicesSchema = zod_1.z.object({
    title: localized("Title"),
    subTitle: localized("Sub-title"),
    shortDesc: localized("Short description"),
    desc: localized("Description"),
    HangingImages: zod_1.z.array(zod_1.z.string()).min(1, "Hanging images are required"),
    SliderImages: zod_1.z.array(zod_1.z.string()).min(1, "Slider images are required"),
    status: statusEnum.optional(),
});
exports.servicesUpdateSchema = zod_1.z.object({
    title: localizedPartial("Title"),
    subTitle: localizedPartial("Sub-title"),
    shortDesc: localizedPartial("Short description"),
    desc: localizedPartial("Description"),
    HangingImages: zod_1.z.array(zod_1.z.string()).min(1).optional(),
    SliderImages: zod_1.z.array(zod_1.z.string()).min(1).optional(),
    status: statusEnum.optional(),
    isDeleted: boolish.optional(),
});
