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
exports.deleteCEOIntro = exports.updateCEOIntro = exports.getCEOIntro = exports.createCEOIntro = void 0;
const appError_1 = require("../../errors/appError");
const ceoIntro_validation_1 = require("./ceoIntro.validation");
const ceoIntro_model_1 = require("./ceoIntro.model");
const LOCALIZED_FIELDS = [
    "title",
    "subTitle",
    "highlightText",
    "shortDesc",
    "desc",
    "quote",
    "ceoName",
    "designation",
    "presentLabel",
];
// multer turns title[en] / locations[0][en] into nested objects and arrays
const pickFromBody = (body = {}) => {
    const data = {};
    for (const f of LOCALIZED_FIELDS) {
        if (body[f] !== undefined)
            data[f] = body[f];
    }
    if (body.locations !== undefined) {
        // a single item can arrive as an object instead of an array
        data.locations = Array.isArray(body.locations)
            ? body.locations
            : Object.values(body.locations);
    }
    return data;
};
// uploaded files (cloudinary returns the url in file.path)
const pickMedia = (req) => {
    var _a, _b, _c, _d;
    const files = ((_a = req.files) !== null && _a !== void 0 ? _a : {});
    const media = {};
    if ((_b = files.ceoImg) === null || _b === void 0 ? void 0 : _b[0])
        media.ceoImg = files.ceoImg[0].path;
    if ((_c = files.bgImg) === null || _c === void 0 ? void 0 : _c[0])
        media.bgImg = files.bgImg[0].path;
    if ((_d = files.video) === null || _d === void 0 ? void 0 : _d[0])
        media.video = files.video[0].path;
    return media;
};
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
    if (Array.isArray(obj.locations)) {
        obj.locations = obj.locations.map((l) => pick(l, lang));
    }
    return obj;
};
const createCEOIntro = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const validated = ceoIntro_validation_1.CEOIntroSchema.parse(pickFromBody(req.body));
        const media = pickMedia(req);
        if (!media.ceoImg || !media.bgImg) {
            return next(new appError_1.appError("Both CEO image and background image are required", 400));
        }
        // single document: only one is allowed, edit it instead
        const existing = yield ceoIntro_model_1.CEOIntro.findOne({ isDeleted: { $ne: true } });
        if (existing) {
            return next(new appError_1.appError("CEO intro already exists, please update it", 400));
        }
        const created = yield ceoIntro_model_1.CEOIntro.create(Object.assign(Object.assign({}, validated), media));
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "CEO intro created successfully",
            data: created,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.createCEOIntro = createCEOIntro;
const getCEOIntro = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const lang = req.query.lang;
        const data = yield ceoIntro_model_1.CEOIntro.find({ isDeleted: { $ne: true } }).sort({
            createdAt: -1,
        });
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: data.length > 0
                ? "CEO intro retrieved successfully"
                : "No CEO intro found",
            data: data.map((d) => localizeDoc(d, lang)),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getCEOIntro = getCEOIntro;
const updateCEOIntro = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const validated = ceoIntro_validation_1.CEOIntroUpdateSchema.parse(pickFromBody(req.body));
        const media = pickMedia(req);
        // only set what was actually sent; a new file replaces the old one
        const $set = Object.fromEntries(Object.entries(Object.assign(Object.assign({}, validated), media)).filter(([, v]) => v !== undefined));
        if (Object.keys($set).length === 0) {
            return next(new appError_1.appError("No data provided to update", 400));
        }
        const updated = yield ceoIntro_model_1.CEOIntro.findOneAndUpdate({ _id: req.params.id, isDeleted: { $ne: true } }, { $set }, { new: true, runValidators: true });
        if (!updated) {
            return next(new appError_1.appError("CEO intro not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "CEO intro updated successfully",
            data: updated,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.updateCEOIntro = updateCEOIntro;
const deleteCEOIntro = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const deleted = yield ceoIntro_model_1.CEOIntro.findOneAndUpdate({ _id: req.params.id, isDeleted: { $ne: true } }, { $set: { isDeleted: true } }, { new: true });
        if (!deleted) {
            return next(new appError_1.appError("CEO intro not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "CEO intro deleted successfully",
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteCEOIntro = deleteCEOIntro;
