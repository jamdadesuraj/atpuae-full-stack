"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OurTeamUpdateSchema = exports.OurTeamSchema = void 0;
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
// img comes from req.file, so it is not validated here
exports.OurTeamSchema = zod_1.z.object({
    name: localized("Name"),
    designation: localized("Designation"),
    shortDesc: localized("Short description"),
});
// updates: any field can be left out, but a field that is sent needs both languages
exports.OurTeamUpdateSchema = exports.OurTeamSchema.partial();
