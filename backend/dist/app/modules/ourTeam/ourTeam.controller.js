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
exports.deleteOurTeam = exports.updateOurTeam = exports.getOurTeam = exports.createOurTeam = void 0;
const appError_1 = require("../../errors/appError");
const ourTeam_validation_1 = require("./ourTeam.validation");
const ourTeam_model_1 = require("./ourTeam.model");
const LOCALIZED_FIELDS = ["name", "designation", "shortDesc"];
// multer turns name[en] into a nested object
const pickFromBody = (body = {}) => {
    const data = {};
    for (const f of LOCALIZED_FIELDS) {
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
const createOurTeam = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const validated = ourTeam_validation_1.OurTeamSchema.parse(pickFromBody(req.body));
        // cloudinary returns the url in file.path
        const img = (_a = req.file) === null || _a === void 0 ? void 0 : _a.path;
        if (!img) {
            return next(new appError_1.appError("Team member image is required", 400));
        }
        const created = yield ourTeam_model_1.OurTeam.create(Object.assign(Object.assign({}, validated), { img }));
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Team member created successfully",
            data: created,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.createOurTeam = createOurTeam;
const getOurTeam = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const lang = req.query.lang;
        // oldest first, so members show in the order they were added
        const data = yield ourTeam_model_1.OurTeam.find({ isDeleted: { $ne: true } }).sort({
            createdAt: 1,
        });
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: data.length > 0
                ? "Team members retrieved successfully"
                : "No team members found",
            data: data.map((d) => localizeDoc(d, lang)),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getOurTeam = getOurTeam;
const updateOurTeam = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const validated = ourTeam_validation_1.OurTeamUpdateSchema.parse(pickFromBody(req.body));
        const img = (_a = req.file) === null || _a === void 0 ? void 0 : _a.path;
        // only set what was actually sent; a new image replaces the old one
        const $set = Object.fromEntries(Object.entries(Object.assign(Object.assign({}, validated), (img && { img }))).filter(([, v]) => v !== undefined));
        if (Object.keys($set).length === 0) {
            return next(new appError_1.appError("No data provided to update", 400));
        }
        const updated = yield ourTeam_model_1.OurTeam.findOneAndUpdate({ _id: req.params.id, isDeleted: { $ne: true } }, { $set }, { new: true, runValidators: true });
        if (!updated) {
            return next(new appError_1.appError("Team member not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Team member updated successfully",
            data: updated,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.updateOurTeam = updateOurTeam;
const deleteOurTeam = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const deleted = yield ourTeam_model_1.OurTeam.findOneAndUpdate({ _id: req.params.id, isDeleted: { $ne: true } }, { $set: { isDeleted: true } }, { new: true });
        if (!deleted) {
            return next(new appError_1.appError("Team member not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Team member deleted successfully",
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteOurTeam = deleteOurTeam;
