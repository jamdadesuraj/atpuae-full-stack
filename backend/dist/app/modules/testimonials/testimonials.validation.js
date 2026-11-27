"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TestimonialsUpdateSchema = exports.TestimonialsSchema = void 0;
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
// image comes from req.file, so it is not validated here
exports.TestimonialsSchema = zod_1.z.object({
    clientName: localized("Client name"),
    designation: localized("Designation"),
    message: localized("Message"),
    // multipart sends numbers as strings, so coerce first
    rating: zod_1.z.coerce
        .number()
        .int("Rating must be a whole number")
        .min(1, "Rating must be at least 1")
        .max(5, "Rating must be at most 5"),
    status: zod_1.z.enum(["active", "inactive"]).default("active"),
});
// updates: any field can be left out, but a localized field that is sent needs both languages
exports.TestimonialsUpdateSchema = exports.TestimonialsSchema.partial();
