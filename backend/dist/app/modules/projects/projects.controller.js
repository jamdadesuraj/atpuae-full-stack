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
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteProject = exports.updateProject = exports.getProjectById = exports.getAllProjects = exports.createProject = void 0;
const mongoose_1 = require("mongoose");
const appError_1 = require("../../errors/appError");
const cloudinary_1 = require("../../config/cloudinary");
const sanitize_helpers_1 = require("../../utils/sanitize.helpers");
const cloudinary_helpers_1 = require("../../utils/cloudinary.helpers");
const projects_validation_1 = require("./projects.validation");
const projects_model_1 = require("./projects.model");
const LOCALIZED_FIELDS = [
    "title",
    "subTitle",
    "brandName",
    "shortDesc",
    "desc",
];
const ARRAY_FIELDS = [
    "tags",
    "amenities",
    "numberofUnits",
    "avalibleUnits",
];
const MEDIA_FIELDS = ["img", "logo", "video"];
const UNIT_FIELDS = [
    "Community",
    "PropertyName",
    "UnitType",
    "View",
    "UnitCode",
    "Bedroom",
];
// ---------- Cloudinary helpers (images and videos) ----------
const getPublicIdFromUrl = (url) => {
    const match = url.match(/\/upload\/(?:v\d+\/)?(.+)\.[^./]+$/);
    return match ? match[1] : null;
};
const getResourceTypeFromUrl = (url) => url.includes("/video/upload/") ? "video" : "image";
const deleteCloudinaryMedia = (url) => __awaiter(void 0, void 0, void 0, function* () {
    // old data may hold plain (non-Cloudinary) URLs: nothing to delete there
    if (!url || !url.includes("res.cloudinary.com"))
        return;
    try {
        const publicId = getPublicIdFromUrl(url);
        if (publicId) {
            yield cloudinary_1.cloudinary.uploader.destroy(publicId, {
                resource_type: getResourceTypeFromUrl(url),
            });
        }
    }
    catch (err) {
        console.error("Cloudinary media deletion failed:", err);
    }
});
const deleteMany = (urls) => __awaiter(void 0, void 0, void 0, function* () {
    // the same URL can appear twice (en + ar), so de-duplicate first
    const unique = Array.from(new Set(urls.filter(Boolean)));
    yield Promise.all(unique.map((u) => deleteCloudinaryMedia(u)));
});
const getFiles = (req) => { var _a; return (_a = req.files) !== null && _a !== void 0 ? _a : {}; };
const getFile = (req, name) => { var _a, _b; return (_b = (_a = getFiles(req)[name]) === null || _a === void 0 ? void 0 : _a[0]) === null || _b === void 0 ? void 0 : _b.path; };
const allUploadedPaths = (req) => Object.values(getFiles(req))
    .flat()
    .map((f) => f.path);
// attaches uploaded amenity images (matched by fileIndex) to their amenity
const resolveAmenities = (amenities, req) => {
    var _a;
    if (!Array.isArray(amenities))
        return amenities;
    const files = (_a = getFiles(req).amenityImages) !== null && _a !== void 0 ? _a : [];
    return amenities.map((_a) => {
        var _b;
        var { fileIndex } = _a, a = __rest(_a, ["fileIndex"]);
        const url = typeof fileIndex === "number" ? (_b = files[fileIndex]) === null || _b === void 0 ? void 0 : _b.path : undefined;
        return Object.assign(Object.assign({}, a), { img: url ? { en: url, ar: url } : a.img });
    });
};
const amenityUrls = (list = []) => list.flatMap((a) => { var _a, _b; return [(_a = a === null || a === void 0 ? void 0 : a.img) === null || _a === void 0 ? void 0 : _a.en, (_b = a === null || a === void 0 ? void 0 : a.img) === null || _b === void 0 ? void 0 : _b.ar]; }).filter(Boolean);
// localized text comes as title[en] / title[ar] (multer nests them);
// arrays come as JSON strings in form-data
const readBody = (req) => {
    var _a;
    const body = (_a = req.body) !== null && _a !== void 0 ? _a : {};
    const parsed = Object.fromEntries(ARRAY_FIELDS.map((f) => [f, (0, cloudinary_helpers_1.parseJson)(body[f], f)]));
    return Object.assign(Object.assign(Object.assign({}, Object.fromEntries([...LOCALIZED_FIELDS, "status"].map((f) => [f, body[f]]))), parsed), { amenities: resolveAmenities(parsed.amenities, req) });
};
// ---------- Localization for ?lang=en|ar ----------
const pick = (value, lang) => (value === null || value === void 0 ? void 0 : value[lang]) || (value === null || value === void 0 ? void 0 : value.en) || "";
const localizeProject = (doc, lang) => {
    var _a, _b, _c, _d;
    const obj = typeof doc.toJSON === "function" ? doc.toJSON() : doc;
    if (lang !== "en" && lang !== "ar")
        return obj;
    for (const field of LOCALIZED_FIELDS) {
        if (obj[field])
            obj[field] = pick(obj[field], lang);
    }
    obj.tags = ((_a = obj.tags) !== null && _a !== void 0 ? _a : []).map((t) => ({ name: pick(t.name, lang) }));
    obj.amenities = ((_b = obj.amenities) !== null && _b !== void 0 ? _b : []).map((a) => ({
        name: pick(a.name, lang),
        img: pick(a.img, lang),
    }));
    obj.numberofUnits = ((_c = obj.numberofUnits) !== null && _c !== void 0 ? _c : []).map((n) => ({
        label: pick(n.label, lang),
        count: pick(n.count, lang),
    }));
    obj.avalibleUnits = ((_d = obj.avalibleUnits) !== null && _d !== void 0 ? _d : []).map((u) => (Object.assign(Object.assign({}, Object.fromEntries(UNIT_FIELDS.map((f) => [f, pick(u[f], lang)]))), { Status: u.Status })));
    return obj;
};
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// ---------- Controllers ----------
const createProject = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const uploaded = allUploadedPaths(req);
    try {
        const img = getFile(req, "img");
        const logo = getFile(req, "logo");
        const video = getFile(req, "video");
        if (!img || !logo || !video) {
            yield deleteMany(uploaded);
            return next(new appError_1.appError("img, logo and video files are all required", 400));
        }
        const validated = projects_validation_1.projectSchema.parse(Object.assign(Object.assign({}, readBody(req)), { img,
            logo,
            video }));
        const duplicate = yield projects_model_1.Projects.exists({
            "title.en": validated.title.en,
            isDeleted: { $ne: true },
        });
        if (duplicate) {
            yield deleteMany(uploaded);
            return next(new appError_1.appError("Project already exists", 400));
        }
        validated.desc = {
            en: (0, sanitize_helpers_1.cleanHtml)(validated.desc.en),
            ar: (0, sanitize_helpers_1.cleanHtml)(validated.desc.ar),
        };
        const created = yield projects_model_1.Projects.create(validated);
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Project created successfully",
            data: created,
        });
    }
    catch (error) {
        yield deleteMany(uploaded); // don't orphan uploads
        next(error);
    }
});
exports.createProject = createProject;
const getAllProjects = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const lang = req.query.lang;
        const status = req.query.status;
        const page = Math.max(Number(req.query.page) || 1, 1);
        const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
        const filter = { isDeleted: { $ne: true } };
        if (status === "active" || status === "inactive")
            filter.status = status;
        const search = (_a = req.query.search) === null || _a === void 0 ? void 0 : _a.trim();
        if (search) {
            const regex = new RegExp(escapeRegex(search), "i");
            filter.$or = [{ "title.en": regex }, { "title.ar": regex }];
        }
        const [data, total] = yield Promise.all([
            projects_model_1.Projects.find(filter)
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit),
            projects_model_1.Projects.countDocuments(filter),
        ]);
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: data.length > 0
                ? "Projects retrieved successfully"
                : "No projects found",
            meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
            data: data.map((d) => localizeProject(d, lang)),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getAllProjects = getAllProjects;
const getProjectById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        if (!(0, mongoose_1.isValidObjectId)(id)) {
            return next(new appError_1.appError("Project not found", 404));
        }
        const project = yield projects_model_1.Projects.findOne({
            _id: id,
            isDeleted: { $ne: true },
        });
        if (!project) {
            return next(new appError_1.appError("Project not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Project retrieved successfully",
            data: localizeProject(project, req.query.lang),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getProjectById = getProjectById;
const updateProject = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const uploaded = allUploadedPaths(req);
    try {
        const existing = yield projects_model_1.Projects.findById(req.params.id);
        if (!existing) {
            yield deleteMany(uploaded);
            return next(new appError_1.appError("Project not found", 404));
        }
        const validated = projects_validation_1.projectUpdateSchema.parse(Object.assign(Object.assign({}, readBody(req)), { img: getFile(req, "img"), logo: getFile(req, "logo"), video: getFile(req, "video") }));
        // Dot-notation so updating only "ar" doesn't wipe "en"
        const $set = {};
        for (const field of LOCALIZED_FIELDS) {
            const value = validated[field];
            if (!value)
                continue;
            Object.keys(value).forEach((lang) => {
                const text = value[lang];
                if (text === undefined)
                    return;
                $set[`${field}.${lang}`] = field === "desc" ? (0, sanitize_helpers_1.cleanHtml)(text) : text;
            });
        }
        for (const field of ARRAY_FIELDS) {
            if (validated[field])
                $set[field] = validated[field];
        }
        for (const field of MEDIA_FIELDS) {
            if (validated[field])
                $set[field] = validated[field];
        }
        if (validated.status)
            $set.status = validated.status;
        if (validated.isDeleted !== undefined)
            $set.isDeleted = validated.isDeleted;
        if (Object.keys($set).length === 0) {
            yield deleteMany(uploaded);
            return next(new appError_1.appError("No data provided to update", 400));
        }
        const updated = yield projects_model_1.Projects.findByIdAndUpdate(req.params.id, { $set }, { new: true, runValidators: true });
        if (!updated) {
            yield deleteMany(uploaded);
            return next(new appError_1.appError("Project not found", 404));
        }
        // Delete replaced media only after a successful DB update
        const replaced = MEDIA_FIELDS.filter((f) => validated[f]).map((f) => existing.get(f));
        // amenity images that were replaced or removed
        if (validated.amenities) {
            const keep = new Set(amenityUrls(validated.amenities));
            const before = amenityUrls(existing.toObject().amenities);
            replaced.push(...before.filter((u) => !keep.has(u)));
        }
        yield deleteMany(replaced);
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Project updated successfully",
            data: updated,
        });
    }
    catch (error) {
        yield deleteMany(uploaded); // don't orphan new uploads
        next(error);
    }
});
exports.updateProject = updateProject;
const deleteProject = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const project = yield projects_model_1.Projects.findByIdAndDelete(req.params.id);
        if (!project) {
            return next(new appError_1.appError("Project not found", 404));
        }
        yield deleteMany([
            project.img,
            project.logo,
            project.video,
            ...amenityUrls(project.toObject().amenities),
        ]);
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Project deleted successfully",
            data: project,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteProject = deleteProject;
