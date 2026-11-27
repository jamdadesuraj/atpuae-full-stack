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
exports.deleteLeadershipTeam = exports.updateLeadershipTeam = exports.getLeadershipTeam = exports.createLeadershipTeam = void 0;
const appError_1 = require("../../errors/appError");
const leadershipTeam_validation_1 = require("./leadershipTeam.validation");
const leadershipTeam_model_1 = require("./leadershipTeam.model");
const LOCALIZED_FIELDS = ["heading", "backgroundText", "desc"];
const uploadedFiles = (req) => Array.isArray(req.files) ? req.files : [];
// multer turns heading[en] / leaders[0][fullName][en] into nested objects/arrays
const pickFromBody = (req) => {
    var _a;
    const body = (_a = req.body) !== null && _a !== void 0 ? _a : {};
    const data = {};
    for (const f of LOCALIZED_FIELDS) {
        if (body[f] !== undefined)
            data[f] = body[f];
    }
    if (body.leaders !== undefined) {
        // a single item can arrive as an object instead of an array
        const leaders = (Array.isArray(body.leaders) ? body.leaders : Object.values(body.leaders)).map((l) => (Object.assign({}, l)));
        // leaders[i][img] files -> leader i (cloudinary returns the url in file.path)
        for (const file of uploadedFiles(req)) {
            const m = file.fieldname.match(/^leaders\[(\d+)\]\[img\]$/);
            if (m && leaders[Number(m[1])])
                leaders[Number(m[1])].img = file.path;
        }
        data.leaders = leaders;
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
    if (Array.isArray(obj.leaders)) {
        obj.leaders = obj.leaders.map((l) => (Object.assign(Object.assign({}, l), { fullName: pick(l.fullName, lang), designation: pick(l.designation, lang), shortDescription: pick(l.shortDescription, lang) })));
    }
    return obj;
};
const createLeadershipTeam = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const validated = leadershipTeam_validation_1.LeadershipTeamSchema.parse(pickFromBody(req));
        // single document: only one is allowed, edit it instead
        const existing = yield leadershipTeam_model_1.LeadershipTeam.findOne({ isDeleted: { $ne: true } });
        if (existing) {
            return next(new appError_1.appError("Leadership team already exists, please update it", 400));
        }
        const created = yield leadershipTeam_model_1.LeadershipTeam.create(validated);
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Leadership team created successfully",
            data: created,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.createLeadershipTeam = createLeadershipTeam;
const getLeadershipTeam = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const lang = req.query.lang;
        const data = yield leadershipTeam_model_1.LeadershipTeam.find({ isDeleted: { $ne: true } }).sort({
            createdAt: -1,
        });
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: data.length > 0
                ? "Leadership team retrieved successfully"
                : "No leadership team found",
            data: data.map((d) => localizeDoc(d, lang)),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getLeadershipTeam = getLeadershipTeam;
const updateLeadershipTeam = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const validated = leadershipTeam_validation_1.LeadershipTeamUpdateSchema.parse(pickFromBody(req));
        // only set what was actually sent
        const $set = Object.fromEntries(Object.entries(validated).filter(([, v]) => v !== undefined));
        if (Object.keys($set).length === 0) {
            return next(new appError_1.appError("No data provided to update", 400));
        }
        const updated = yield leadershipTeam_model_1.LeadershipTeam.findOneAndUpdate({ _id: req.params.id, isDeleted: { $ne: true } }, { $set }, { new: true, runValidators: true });
        if (!updated) {
            return next(new appError_1.appError("Leadership team not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Leadership team updated successfully",
            data: updated,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.updateLeadershipTeam = updateLeadershipTeam;
const deleteLeadershipTeam = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const deleted = yield leadershipTeam_model_1.LeadershipTeam.findOneAndUpdate({ _id: req.params.id, isDeleted: { $ne: true } }, { $set: { isDeleted: true } }, { new: true });
        if (!deleted) {
            return next(new appError_1.appError("Leadership team not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Leadership team deleted successfully",
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteLeadershipTeam = deleteLeadershipTeam;
