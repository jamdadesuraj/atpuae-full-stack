"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LeadershipTeamUpdateSchema = exports.LeadershipTeamSchema = void 0;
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
const leaderSchema = zod_1.z.object({
    // url comes from the uploaded file (or the existing url on update)
    img: zod_1.z.string().trim().min(1, "Leader image is required"),
    fullName: localized("Full name"),
    designation: localized("Designation"),
    shortDescription: localized("Short description"),
});
exports.LeadershipTeamSchema = zod_1.z.object({
    heading: localized("Heading"),
    backgroundText: localized("Background text"),
    desc: localized("Description"),
    leaders: zod_1.z.array(leaderSchema).min(1, "At least one leader is required"),
});
// updates: any field can be left out, but a field that is sent must be complete
// (leaders replaces the whole list)
exports.LeadershipTeamUpdateSchema = exports.LeadershipTeamSchema.partial();
