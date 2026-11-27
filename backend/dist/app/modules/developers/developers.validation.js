"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.developerUpdateSchema = exports.developerSchema = void 0;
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
const partialLocalized = (label, min = 2) => zod_1.z
    .object({
    en: zod_1.z
        .string()
        .trim()
        .min(min, `${label} (English) is too short`)
        .optional(),
    ar: zod_1.z
        .string()
        .trim()
        .min(min, `${label} (Arabic) is too short`)
        .optional(),
})
    .optional();
const statusEnum = zod_1.z.enum(["active", "inactive"]);
exports.developerSchema = zod_1.z.object({
    developerName: localized("Title"),
    shortDesc: localized("Short description"),
    img: zod_1.z.string().optional(),
    status: statusEnum.optional(),
});
exports.developerUpdateSchema = zod_1.z.object({
    developerName: partialLocalized("Title"),
    shortDesc: partialLocalized("Short description"),
    img: zod_1.z.string().optional(),
    status: statusEnum.optional(),
});
