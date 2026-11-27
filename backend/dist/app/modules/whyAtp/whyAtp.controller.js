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
exports.deleteWhyAtp = exports.updateWhyAtp = exports.getWhyAtp = exports.createWhyAtp = void 0;
const appError_1 = require("../../errors/appError");
const whyAtp_validation_1 = require("./whyAtp.validation");
const whyAtp_model_1 = require("./whyAtp.model");
const LOCALIZED_FIELDS = ["badgeText", "heading", "desc"];
const uploadedFiles = (req) => Array.isArray(req.files) ? req.files : [];
// multer turns badgeText[en] / points[0][title][en] into nested objects/arrays
const pickFromBody = (req) => {
    var _a;
    const body = (_a = req.body) !== null && _a !== void 0 ? _a : {};
    const data = {};
    for (const f of LOCALIZED_FIELDS) {
        if (body[f] !== undefined)
            data[f] = body[f];
    }
    if (body.points !== undefined) {
        // a single item can arrive as an object instead of an array
        const points = (Array.isArray(body.points) ? body.points : Object.values(body.points)).map((p) => (Object.assign({}, p)));
        // points[i][icon] files -> point i (cloudinary returns the url in file.path)
        for (const file of uploadedFiles(req)) {
            const m = file.fieldname.match(/^points\[(\d+)\]\[icon\]$/);
            if (m && points[Number(m[1])])
                points[Number(m[1])].icon = file.path;
        }
        data.points = points;
    }
    return data;
};
const pickMainImg = (req) => { var _a; return (_a = uploadedFiles(req).find((f) => f.fieldname === "mainImg")) === null || _a === void 0 ? void 0 : _a.path; };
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
    if (Array.isArray(obj.points)) {
        obj.points = obj.points.map((p) => (Object.assign(Object.assign({}, p), { title: pick(p.title, lang), desc: pick(p.desc, lang) })));
    }
    return obj;
};
const createWhyAtp = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const validated = whyAtp_validation_1.WhyAtpSchema.parse(pickFromBody(req));
        const mainImg = pickMainImg(req);
        if (!mainImg) {
            return next(new appError_1.appError("Main image is required", 400));
        }
        // single document: only one is allowed, edit it instead
        const existing = yield whyAtp_model_1.WhyAtp.findOne({ isDeleted: { $ne: true } });
        if (existing) {
            return next(new appError_1.appError("Why ATP already exists, please update it", 400));
        }
        const created = yield whyAtp_model_1.WhyAtp.create(Object.assign(Object.assign({}, validated), { mainImg }));
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Why ATP created successfully",
            data: created,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.createWhyAtp = createWhyAtp;
const getWhyAtp = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const lang = req.query.lang;
        const data = yield whyAtp_model_1.WhyAtp.find({ isDeleted: { $ne: true } }).sort({
            createdAt: -1,
        });
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: data.length > 0 ? "Why ATP retrieved successfully" : "No why ATP found",
            data: data.map((d) => localizeDoc(d, lang)),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getWhyAtp = getWhyAtp;
const updateWhyAtp = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const validated = whyAtp_validation_1.WhyAtpUpdateSchema.parse(pickFromBody(req));
        const mainImg = pickMainImg(req);
        // only set what was actually sent; a new image replaces the old one
        const $set = Object.fromEntries(Object.entries(Object.assign(Object.assign({}, validated), (mainImg && { mainImg }))).filter(([, v]) => v !== undefined));
        if (Object.keys($set).length === 0) {
            return next(new appError_1.appError("No data provided to update", 400));
        }
        const updated = yield whyAtp_model_1.WhyAtp.findOneAndUpdate({ _id: req.params.id, isDeleted: { $ne: true } }, { $set }, { new: true, runValidators: true });
        if (!updated) {
            return next(new appError_1.appError("Why ATP not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Why ATP updated successfully",
            data: updated,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.updateWhyAtp = updateWhyAtp;
const deleteWhyAtp = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const deleted = yield whyAtp_model_1.WhyAtp.findOneAndUpdate({ _id: req.params.id, isDeleted: { $ne: true } }, { $set: { isDeleted: true } }, { new: true });
        if (!deleted) {
            return next(new appError_1.appError("Why ATP not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Why ATP deleted successfully",
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteWhyAtp = deleteWhyAtp;
