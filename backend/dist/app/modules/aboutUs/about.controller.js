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
exports.updateAboutUs = exports.getAboutUs = exports.createAboutUs = void 0;
const about_model_1 = require("./about.model");
const about_validation_1 = require("./about.validation");
const appError_1 = require("../../errors/appError");
const LOCALIZED_FIELDS = [
    "title",
    "subTitle",
    "shortDesc",
    "missionTitle",
    "missionSubTitle",
    "mission",
    "vision",
    "highlightsTitle",
];
// multer turns title[en] / values[0][title][en] into nested objects/arrays
const pickFromBody = (body = {}) => Object.fromEntries([...LOCALIZED_FIELDS, "values"].map((f) => [f, body[f]]));
// ?lang=en|ar -> plain strings instead of { en, ar }
const pick = (value, lang) => { var _a, _b; return (_b = (_a = value === null || value === void 0 ? void 0 : value[lang]) !== null && _a !== void 0 ? _a : value === null || value === void 0 ? void 0 : value.en) !== null && _b !== void 0 ? _b : ""; };
const localizeDoc = (doc, lang) => {
    var _a;
    const obj = typeof doc.toJSON === "function" ? doc.toJSON() : doc;
    if (lang !== "en" && lang !== "ar")
        return obj;
    for (const field of LOCALIZED_FIELDS) {
        if (obj[field])
            obj[field] = pick(obj[field], lang);
    }
    obj.values = ((_a = obj.values) !== null && _a !== void 0 ? _a : []).map((v) => ({
        title: pick(v.title, lang),
        desc: pick(v.desc, lang),
    }));
    return obj;
};
const createAboutUs = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const validateData = about_validation_1.aboutUsSchema.parse(pickFromBody(req.body));
        const existing = yield about_model_1.AboutUs.findOne({
            "title.en": validateData.title.en,
            isDeleted: { $ne: true },
        });
        if (existing) {
            return next(new appError_1.appError("About Us already exists", 400));
        }
        const created = yield about_model_1.AboutUs.create(validateData);
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "About Us created successfully",
            data: created,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.createAboutUs = createAboutUs;
const getAboutUs = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const lang = req.query.lang;
        const data = yield about_model_1.AboutUs.find({ isDeleted: { $ne: true } }).sort({
            createdAt: -1,
        });
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: data.length > 0
                ? "About us retrieved successfully"
                : "No about us found",
            data: data.map((d) => localizeDoc(d, lang)),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getAboutUs = getAboutUs;
const updateAboutUs = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const validated = about_validation_1.aboutUsUpdateSchema.parse(pickFromBody(req.body));
        // Dot-notation so updating only "ar" doesn't wipe "en"
        const $set = {};
        for (const field of LOCALIZED_FIELDS) {
            const value = validated[field];
            if (!value)
                continue;
            Object.keys(value).forEach((lang) => {
                if (value[lang] !== undefined) {
                    $set[`${field}.${lang}`] = value[lang];
                }
            });
        }
        if (validated.values)
            $set.values = validated.values;
        if (Object.keys($set).length === 0) {
            return next(new appError_1.appError("No data provided to update", 400));
        }
        const updated = yield about_model_1.AboutUs.findOneAndUpdate({ _id: req.params.id, isDeleted: { $ne: true } }, { $set }, { new: true, runValidators: true });
        if (!updated) {
            return next(new appError_1.appError("About us not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "About us updated successfully",
            data: updated,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.updateAboutUs = updateAboutUs;
