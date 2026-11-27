"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CEOIntroUpdateSchema = exports.CEOIntroSchema = void 0;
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
// files (ceoImg, bgImg, video) come from req.files, not from the body, so they are not validated here
exports.CEOIntroSchema = zod_1.z.object({
    title: localized("Title"),
    subTitle: localized("Sub title"),
    highlightText: localized("Highlight text"),
    shortDesc: localized("Short description"),
    desc: localized("Description"),
    quote: localized("Quote"),
    ceoName: localized("CEO name"),
    designation: localized("Designation"),
    presentLabel: localized("Present label"),
    locations: zod_1.z
        .array(localized("Location"))
        .min(1, "At least one location is required"),
});
// updates: any field can be left out, but a field that is sent needs both languages
// (locations replaces the whole list)
exports.CEOIntroUpdateSchema = exports.CEOIntroSchema.partial();
