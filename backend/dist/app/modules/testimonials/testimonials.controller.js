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
exports.deleteTestimonial = exports.updateTestimonial = exports.getTestimonials = exports.createTestimonial = void 0;
const appError_1 = require("../../errors/appError");
const testimonials_validation_1 = require("./testimonials.validation");
const testimonials_model_1 = require("./testimonials.model");
const LOCALIZED_FIELDS = ["clientName", "designation", "message"];
const PLAIN_FIELDS = ["rating", "status"];
// multer turns clientName[en] into a nested object
const pickFromBody = (body = {}) => {
    const data = {};
    for (const f of [...LOCALIZED_FIELDS, ...PLAIN_FIELDS]) {
        if (body[f] !== undefined)
            data[f] = body[f];
    }
    return data;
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
    return obj;
};
const createTestimonial = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const validated = testimonials_validation_1.TestimonialsSchema.parse(pickFromBody(req.body));
        // cloudinary returns the url in file.path
        const image = (_a = req.file) === null || _a === void 0 ? void 0 : _a.path;
        if (!image) {
            return next(new appError_1.appError("Client image is required", 400));
        }
        const created = yield testimonials_model_1.Testimonials.create(Object.assign(Object.assign({}, validated), { image }));
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Testimonial created successfully",
            data: created,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.createTestimonial = createTestimonial;
const getTestimonials = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const lang = req.query.lang;
        const status = req.query.status;
        // ?status=active for the public site; the admin panel omits it to see everything
        const filter = { isDeleted: { $ne: true } };
        if (status === "active" || status === "inactive")
            filter.status = status;
        const data = yield testimonials_model_1.Testimonials.find(filter).sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: data.length > 0
                ? "Testimonials retrieved successfully"
                : "No testimonials found",
            data: data.map((d) => localizeDoc(d, lang)),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getTestimonials = getTestimonials;
const updateTestimonial = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const validated = testimonials_validation_1.TestimonialsUpdateSchema.parse(pickFromBody(req.body));
        const image = (_a = req.file) === null || _a === void 0 ? void 0 : _a.path;
        // only set what was actually sent; a new image replaces the old one
        const $set = Object.fromEntries(Object.entries(Object.assign(Object.assign({}, validated), (image && { image }))).filter(([, v]) => v !== undefined));
        if (Object.keys($set).length === 0) {
            return next(new appError_1.appError("No data provided to update", 400));
        }
        const updated = yield testimonials_model_1.Testimonials.findOneAndUpdate({ _id: req.params.id, isDeleted: { $ne: true } }, { $set }, { new: true, runValidators: true });
        if (!updated) {
            return next(new appError_1.appError("Testimonial not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Testimonial updated successfully",
            data: updated,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.updateTestimonial = updateTestimonial;
const deleteTestimonial = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const deleted = yield testimonials_model_1.Testimonials.findOneAndUpdate({ _id: req.params.id, isDeleted: { $ne: true } }, { $set: { isDeleted: true } }, { new: true });
        if (!deleted) {
            return next(new appError_1.appError("Testimonial not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Testimonial deleted successfully",
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteTestimonial = deleteTestimonial;
