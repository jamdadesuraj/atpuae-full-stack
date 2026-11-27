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
exports.deleteService = exports.updateService = exports.getServiceById = exports.getAllServices = exports.createService = void 0;
const mongoose_1 = require("mongoose");
const appError_1 = require("../../errors/appError");
const cloudinary_1 = require("../../config/cloudinary");
const sanitize_helpers_1 = require("../../utils/sanitize.helpers");
const services_validation_1 = require("./services.validation");
const services_model_1 = require("./services.model");
const LOCALIZED_FIELDS = ["title", "subTitle", "shortDesc", "desc"];
const MEDIA_FIELDS = ["HangingImages", "SliderImages"];
// ---------- Cloudinary helpers ----------
const getPublicIdFromUrl = (url) => {
    const match = url.match(/\/upload\/(?:v\d+\/)?(.+)\.[^./]+$/);
    return match ? match[1] : null;
};
// existingHangingImages / existingSliderImages arrive as JSON strings
const parseUrlList = (raw) => {
    if (raw === undefined)
        return undefined; // field not sent -> leave images alone
    try {
        const parsed = JSON.parse(String(raw));
        return Array.isArray(parsed)
            ? parsed.filter((u) => typeof u === "string")
            : undefined;
    }
    catch (_a) {
        return undefined;
    }
};
const getResourceTypeFromUrl = (url) => url.includes("/video/upload/") ? "video" : "image";
const deleteCloudinaryMedia = (url) => __awaiter(void 0, void 0, void 0, function* () {
    if (!url)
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
    yield Promise.all(urls.map((u) => deleteCloudinaryMedia(u)));
});
const getFiles = (req) => { var _a; return (_a = req.files) !== null && _a !== void 0 ? _a : {}; };
const getPaths = (req, name) => { var _a; return ((_a = getFiles(req)[name]) !== null && _a !== void 0 ? _a : []).map((f) => f.path); };
const allUploadedPaths = (req) => Object.values(getFiles(req))
    .flat()
    .map((f) => f.path);
// localized text arrives as title[en] / title[ar] (multer nests them)
const readBody = (body = {}) => Object.fromEntries([...LOCALIZED_FIELDS, "status", "isDeleted"].map((f) => [f, body[f]]));
// ---------- Localization for ?lang=en|ar ----------
const pick = (value, lang) => (value === null || value === void 0 ? void 0 : value[lang]) || (value === null || value === void 0 ? void 0 : value.en) || "";
const localizeService = (doc, lang) => {
    const obj = typeof doc.toJSON === "function" ? doc.toJSON() : doc;
    if (lang !== "en" && lang !== "ar")
        return obj;
    for (const field of LOCALIZED_FIELDS) {
        if (obj[field])
            obj[field] = pick(obj[field], lang);
    }
    return obj;
};
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// ---------- Controllers ----------
const createService = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const uploaded = allUploadedPaths(req);
    try {
        const validated = services_validation_1.servicesSchema.parse(Object.assign(Object.assign({}, readBody(req.body)), { HangingImages: getPaths(req, "HangingImages"), SliderImages: getPaths(req, "SliderImages") }));
        const duplicate = yield services_model_1.Services.exists({
            "title.en": validated.title.en,
            isDeleted: { $ne: true },
        });
        if (duplicate) {
            yield deleteMany(uploaded);
            return next(new appError_1.appError("Service already exists", 400));
        }
        validated.desc = {
            en: (0, sanitize_helpers_1.cleanHtml)(validated.desc.en),
            ar: (0, sanitize_helpers_1.cleanHtml)(validated.desc.ar),
        };
        const created = yield services_model_1.Services.create(validated);
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Service created successfully",
            data: created,
        });
    }
    catch (error) {
        yield deleteMany(uploaded); // don't orphan uploads
        next(error);
    }
});
exports.createService = createService;
const getAllServices = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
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
            services_model_1.Services.find(filter)
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit),
            services_model_1.Services.countDocuments(filter),
        ]);
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: data.length > 0
                ? "Services retrieved successfully"
                : "No services found",
            meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
            data: data.map((d) => localizeService(d, lang)),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getAllServices = getAllServices;
const getServiceById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        if (!(0, mongoose_1.isValidObjectId)(id)) {
            return next(new appError_1.appError("Service not found", 404));
        }
        const service = yield services_model_1.Services.findOne({
            _id: id,
            isDeleted: { $ne: true },
        });
        if (!service) {
            return next(new appError_1.appError("Service not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Service retrieved successfully",
            data: localizeService(service, req.query.lang),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getServiceById = getServiceById;
const updateService = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const uploaded = allUploadedPaths(req);
    try {
        const { id } = req.params;
        if (!(0, mongoose_1.isValidObjectId)(id)) {
            yield deleteMany(uploaded);
            return next(new appError_1.appError("Service not found", 404));
        }
        const existing = yield services_model_1.Services.findById(id);
        if (!existing) {
            yield deleteMany(uploaded);
            return next(new appError_1.appError("Service not found", 404));
        }
        // text fields / status only; images are handled separately below
        const validated = services_validation_1.servicesUpdateSchema.parse(readBody(req.body));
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
        // Final images = kept saved images + newly uploaded ones
        const keptFromClient = {
            HangingImages: parseUrlList(req.body.existingHangingImages),
            SliderImages: parseUrlList(req.body.existingSliderImages),
        };
        const removed = [];
        for (const field of MEDIA_FIELDS) {
            const current = (_a = existing.get(field)) !== null && _a !== void 0 ? _a : [];
            const kept = keptFromClient[field];
            const added = getPaths(req, field);
            if (kept === undefined && added.length === 0)
                continue; // nothing to change
            // only keep URLs that really belong to this service
            const keptValid = kept === undefined ? current : current.filter((u) => kept.includes(u));
            $set[field] = [...keptValid, ...added];
            removed.push(...current.filter((u) => !keptValid.includes(u)));
        }
        if (validated.status)
            $set.status = validated.status;
        if (validated.isDeleted !== undefined)
            $set.isDeleted = validated.isDeleted;
        if (Object.keys($set).length === 0) {
            yield deleteMany(uploaded);
            return next(new appError_1.appError("No data provided to update", 400));
        }
        const updated = yield services_model_1.Services.findByIdAndUpdate(id, { $set }, { new: true, runValidators: true });
        if (!updated) {
            yield deleteMany(uploaded);
            return next(new appError_1.appError("Service not found", 404));
        }
        // Delete removed media only after a successful DB update
        yield deleteMany(removed);
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Service updated successfully",
            data: updated,
        });
    }
    catch (error) {
        yield deleteMany(uploaded); // don't orphan new uploads
        next(error);
    }
});
exports.updateService = updateService;
const deleteService = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        if (!(0, mongoose_1.isValidObjectId)(id)) {
            return next(new appError_1.appError("Service not found", 404));
        }
        const service = yield services_model_1.Services.findByIdAndDelete(id);
        if (!service) {
            return next(new appError_1.appError("Service not found", 404));
        }
        yield deleteMany([...service.HangingImages, ...service.SliderImages]);
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Service deleted successfully",
            data: service,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteService = deleteService;
