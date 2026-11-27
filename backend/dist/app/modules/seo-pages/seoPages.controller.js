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
exports.saveSeo = exports.getSeoByPage = exports.getSeo = void 0;
const appError_1 = require("../../errors/appError");
const seoPages_interface_1 = require("./seoPages.interface");
const seopages_model_1 = require("./seopages.model");
const seoPages_validation_1 = require("./seoPages.validation");
// accepts unknown so it works with express params typed as string | string[]
const isSeoPage = (p) => typeof p === "string" && seoPages_interface_1.SEO_PAGES.includes(p);
// ?lang=en|ar -> single string, ignores arrays like ?lang=en&lang=ar
const getLang = (value) => typeof value === "string" ? value : undefined;
// plain strings instead of { en, ar }
const pick = (value, lang) => { var _a, _b; return (_b = (_a = value === null || value === void 0 ? void 0 : value[lang]) !== null && _a !== void 0 ? _a : value === null || value === void 0 ? void 0 : value.en) !== null && _b !== void 0 ? _b : ""; };
const localizeDoc = (doc, lang) => {
    const obj = typeof doc.toJSON === "function" ? doc.toJSON() : doc;
    if (lang !== "en" && lang !== "ar")
        return obj;
    obj.title = pick(obj.title, lang);
    obj.subTitle = pick(obj.subTitle, lang);
    return obj;
};
// admin: all pages
const getSeo = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const lang = getLang(req.query.lang);
        const data = yield seopages_model_1.Seo.find();
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: data.length > 0 ? "SEO retrieved successfully" : "No SEO found",
            data: data.map((d) => localizeDoc(d, lang)),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getSeo = getSeo;
// public site: one page, e.g. GET /seo/about-us?lang=ar
const getSeoByPage = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { page } = req.params;
        if (!isSeoPage(page)) {
            return next(new appError_1.appError("Invalid page", 400));
        }
        const lang = getLang(req.query.lang);
        const doc = yield seopages_model_1.Seo.findOne({ page });
        if (!doc) {
            return next(new appError_1.appError("SEO not found for this page", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "SEO retrieved successfully",
            data: localizeDoc(doc, lang),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getSeoByPage = getSeoByPage;
// create or update the SEO of one page
const saveSeo = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    try {
        const { page } = req.params;
        if (!isSeoPage(page)) {
            return next(new appError_1.appError("Invalid page", 400));
        }
        const validated = seoPages_validation_1.SeoSchema.parse({
            title: (_a = req.body) === null || _a === void 0 ? void 0 : _a.title,
            subTitle: (_b = req.body) === null || _b === void 0 ? void 0 : _b.subTitle,
        });
        // cloudinary returns the url in file.path
        const file = req.file;
        const existing = yield seopages_model_1.Seo.findOne({ page });
        if (!existing && !file) {
            return next(new appError_1.appError("Image or video is required", 400));
        }
        const media = file
            ? {
                media: file.path,
                mediaType: file.mimetype.startsWith("video/") ? "video" : "image",
            }
            : {};
        const saved = yield seopages_model_1.Seo.findOneAndUpdate({ page }, { $set: Object.assign(Object.assign({}, validated), media) }, {
            new: true,
            upsert: true,
            runValidators: true,
            setDefaultsOnInsert: true,
        });
        res.status(existing ? 200 : 201).json({
            success: true,
            statusCode: existing ? 200 : 201,
            message: existing
                ? "SEO updated successfully"
                : "SEO created successfully",
            data: saved,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.saveSeo = saveSeo;
