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
exports.deleteSlidingText = exports.updateSlidingText = exports.getSlidingText = exports.createSlidingText = void 0;
const slidingText_model_1 = require("./slidingText.model");
const slidingText_validation_1 = require("./slidingText.validation");
const appError_1 = require("../../errors/appError");
// multer turns values[0][en] into a nested array of objects
const pickFromBody = (body = {}) => {
    let values = body.values;
    // a single item can arrive as an object instead of an array
    if (values && !Array.isArray(values)) {
        values = Object.values(values);
    }
    return { values };
};
// ?lang=en|ar -> plain strings instead of { en, ar }
const pick = (value, lang) => { var _a, _b; return (_b = (_a = value === null || value === void 0 ? void 0 : value[lang]) !== null && _a !== void 0 ? _a : value === null || value === void 0 ? void 0 : value.en) !== null && _b !== void 0 ? _b : ""; };
const localizeDoc = (doc, lang) => {
    const obj = typeof doc.toJSON === "function" ? doc.toJSON() : doc;
    if (lang !== "en" && lang !== "ar")
        return obj;
    if (Array.isArray(obj.values)) {
        obj.values = obj.values.map((v) => pick(v, lang));
    }
    return obj;
};
const createSlidingText = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const validated = slidingText_validation_1.SlidingTextSchema.parse(pickFromBody(req.body));
        // single document: only one is allowed, edit it instead
        const existing = yield slidingText_model_1.SlidingText.findOne({ isDeleted: { $ne: true } });
        if (existing) {
            return next(new appError_1.appError("Sliding text already exists, please update it", 400));
        }
        const created = yield slidingText_model_1.SlidingText.create(validated);
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Sliding text created successfully",
            data: created,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.createSlidingText = createSlidingText;
const getSlidingText = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const lang = req.query.lang;
        const data = yield slidingText_model_1.SlidingText.find({ isDeleted: { $ne: true } }).sort({
            createdAt: -1,
        });
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: data.length > 0
                ? "Sliding text retrieved successfully"
                : "No sliding text found",
            data: data.map((d) => localizeDoc(d, lang)),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getSlidingText = getSlidingText;
const updateSlidingText = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const validated = slidingText_validation_1.SlidingTextUpdateSchema.parse(pickFromBody(req.body));
        // the page sends the full list, so replace the whole array
        const updated = yield slidingText_model_1.SlidingText.findOneAndUpdate({ _id: req.params.id, isDeleted: { $ne: true } }, { $set: { values: validated.values } }, { new: true, runValidators: true });
        if (!updated) {
            return next(new appError_1.appError("Sliding text not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Sliding text updated successfully",
            data: updated,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.updateSlidingText = updateSlidingText;
const deleteSlidingText = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const deleted = yield slidingText_model_1.SlidingText.findOneAndUpdate({ _id: req.params.id, isDeleted: { $ne: true } }, { $set: { isDeleted: true } }, { new: true });
        if (!deleted) {
            return next(new appError_1.appError("Sliding text not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Sliding text deleted successfully",
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteSlidingText = deleteSlidingText;
