"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SlidingTextUpdateSchema = exports.SlidingTextSchema = void 0;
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
// the page always sends the full list, so create and update share one schema
exports.SlidingTextSchema = zod_1.z.object({
    values: zod_1.z.array(localized("Value")).min(1, "At least one value is required"),
});
exports.SlidingTextUpdateSchema = exports.SlidingTextSchema;
