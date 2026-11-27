"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OurProcessUpdateSchema = exports.OurProcessSchema = void 0;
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
const processStepSchema = zod_1.z.object({
    title: localized("Step title"),
    shortDesc: localized("Step short description"),
    // url comes from the uploaded file (or the existing url on update)
    img: zod_1.z.string().trim().min(1, "Step image is required"),
});
// bgImg comes from req.files, so it is not validated here
exports.OurProcessSchema = zod_1.z.object({
    title: localized("Title"),
    subTitle: localized("Sub title"),
    highlightText: localized("Highlight text"),
    shortDesc: localized("Short description"),
    desc: localized("Description"),
    buttonText: localized("Button text"),
    buttonLink: localized("Button link", 1),
    processSteps: zod_1.z
        .array(processStepSchema)
        .min(1, "At least one process step is required"),
});
// updates: any field can be left out, but a field that is sent must be complete
// (processSteps replaces the whole list)
exports.OurProcessUpdateSchema = exports.OurProcessSchema.partial();
