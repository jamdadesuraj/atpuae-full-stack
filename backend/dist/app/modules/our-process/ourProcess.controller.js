"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteOurProcess = exports.updateOurProcess = exports.getOurProcess = exports.createOurProcess = void 0;
const appError_1 = require("../../errors/appError");
const ourProcess_validation_1 = require("./ourProcess.validation");
const ourProcess_model_1 = require("./ourProcess.model");
const LOCALIZED_FIELDS = [
    "title",
    "subTitle",
    "highlightText",
    "shortDesc",
    "desc",
    "buttonText",
    "buttonLink",
];
const uploadedFiles = (req) => Array.isArray(req.files) ? req.files : [];
// multer turns title[en] / processSteps[0][title][en] into nested objects/arrays
const pickFromBody = (req) => {
    var _a;
    const body = (_a = req.body) !== null && _a !== void 0 ? _a : {};
    const data = {};
    for (const f of LOCALIZED_FIELDS) {
        if (body[f] !== undefined)
            data[f] = body[f];
    }
    if (body.processSteps !== undefined) {
        // a single item can arrive as an object instead of an array
        const steps = (Array.isArray(body.processSteps)
            ? body.processSteps
            : Object.values(body.processSteps)).map((s) => (Object.assign({}, s)));
        // processSteps[i][img] files -> step i (cloudinary returns the url in file.path)
        for (const file of uploadedFiles(req)) {
            const m = file.fieldname.match(/^processSteps\[(\d+)\]\[img\]$/);
            if (m && steps[Number(m[1])])
                steps[Number(m[1])].img = file.path;
        }
        data.processSteps = steps;
    }
    return data;
};
const pickBgImg = (req) => { var _a; return (_a = uploadedFiles(req).find((f) => f.fieldname === "bgImg")) === null || _a === void 0 ? void 0 : _a.path; };
// ?lang=en|ar -> plain strings instead of { en, ar }
const pick = (value, lang) => { var _a, _b; return (_b = (_a = value === null || value === void 0 ? void 0 : value[lang]) !== null && _a !== void 0 ? _a : value === null || value === void 0 ? void 0 : value.en) !== null && _b !== void 0 ? _b : ""; };
const localizeDoc = (doc, lang) => {
    const obj = typeof doc.toJSON === "function" ? doc.toJSON() : doc;
    if (lang !== "en" && lang !== "ar")
        return obj;
    for (const field of LOCALIZED_FIELDS) {
        if (obj[field])
            obj[field] = pick(obj[field], lang);
    }
    if (Array.isArray(obj.processSteps)) {
        obj.processSteps = obj.processSteps.map((s) => (Object.assign(Object.assign({}, s), { title: pick(s.title, lang), shortDesc: pick(s.shortDesc, lang) })));
    }
    return obj;
};
const createOurProcess = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const validated = ourProcess_validation_1.OurProcessSchema.parse(pickFromBody(req));
        const bgImg = pickBgImg(req);
        if (!bgImg) {
            return next(new appError_1.appError("Background image is required", 400));
        }
        // single document: only one is allowed, edit it instead
        const existing = yield ourProcess_model_1.OurProcess.findOne({ isDeleted: { $ne: true } });
        if (existing) {
            return next(new appError_1.appError("Our process already exists, please update it", 400));
        }
        const created = yield ourProcess_model_1.OurProcess.create(Object.assign(Object.assign({}, validated), { bgImg }));
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Our process created successfully",
            data: created,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.createOurProcess = createOurProcess;
const getOurProcess = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const lang = req.query.lang;
        const data = yield ourProcess_model_1.OurProcess.find({ isDeleted: { $ne: true } }).sort({
            createdAt: -1,
        });
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: data.length > 0
                ? "Our process retrieved successfully"
                : "No our process found",
            data: data.map((d) => localizeDoc(d, lang)),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getOurProcess = getOurProcess;
const updateOurProcess = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const validated = ourProcess_validation_1.OurProcessUpdateSchema.parse(pickFromBody(req));
        const bgImg = pickBgImg(req);
        // only set what was actually sent; a new image replaces the old one
        const $set = Object.fromEntries(Object.entries(Object.assign(Object.assign({}, validated), (bgImg && { bgImg }))).filter(([, v]) => v !== undefined));
        if (Object.keys($set).length === 0) {
            return next(new appError_1.appError("No data provided to update", 400));
        }
        const updated = yield ourProcess_model_1.OurProcess.findOneAndUpdate({ _id: req.params.id, isDeleted: { $ne: true } }, { $set }, { new: true, runValidators: true });
        if (!updated) {
            return next(new appError_1.appError("Our process not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Our process updated successfully",
            data: updated,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.updateOurProcess = updateOurProcess;
const deleteOurProcess = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const deleted = yield ourProcess_model_1.OurProcess.findOneAndUpdate({ _id: req.params.id, isDeleted: { $ne: true } }, { $set: { isDeleted: true } }, { new: true });
        if (!deleted) {
            return next(new appError_1.appError("Our process not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Our process deleted successfully",
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteOurProcess = deleteOurProcess;
