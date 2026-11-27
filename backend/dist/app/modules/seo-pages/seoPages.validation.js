"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SeoSchema = void 0;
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
// media comes from req.file, so it is not validated here
exports.SeoSchema = zod_1.z.object({
    title: localized("Title"),
    subTitle: localized("Sub title"),
});
