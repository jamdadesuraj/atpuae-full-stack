"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhyAtpUpdateSchema = exports.WhyAtpSchema = void 0;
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
const pointSchema = zod_1.z.object({
    icon: zod_1.z.string().trim().min(1, "Point icon is required"),
    title: localized("Point title"),
    desc: localized("Point description"),
});
exports.WhyAtpSchema = zod_1.z.object({
    badgeText: localized("Badge text"),
    heading: localized("Heading"),
    desc: localized("Description"),
    points: zod_1.z.array(pointSchema).min(1, "At least one point is required"),
});
exports.WhyAtpUpdateSchema = exports.WhyAtpSchema.partial();
