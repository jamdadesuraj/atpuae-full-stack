"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.aboutUsUpdateSchema = exports.aboutUsSchema = void 0;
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
const partialLocalized = (label) => localized(label).partial().optional();
const valueSchema = zod_1.z.object({
    title: localized("Value title"),
    desc: localized("Value description"),
});
exports.aboutUsSchema = zod_1.z.object({
    title: localized("Title"),
    subTitle: localized("Sub-title"),
    shortDesc: localized("Description"),
    missionTitle: localized("Our value"),
    missionSubTitle: localized("Our value description"),
    mission: localized("Mission"),
    vision: localized("Vision"),
    highlightsTitle: localized("Highlight text"),
    values: zod_1.z.array(valueSchema).optional(),
    isDeleted: zod_1.z.boolean().optional(),
});
exports.aboutUsUpdateSchema = zod_1.z.object({
    title: partialLocalized("Title"),
    subTitle: partialLocalized("Sub-title"),
    shortDesc: partialLocalized("Description"),
    missionTitle: partialLocalized("Our value"),
    missionSubTitle: partialLocalized("Our value description"),
    mission: partialLocalized("Mission"),
    vision: partialLocalized("Vision"),
    highlightsTitle: partialLocalized("Highlight text"),
    values: zod_1.z.array(valueSchema).optional(),
});
