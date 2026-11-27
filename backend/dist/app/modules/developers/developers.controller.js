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
exports.deleteDeveloperById = exports.updateDeveloperById = exports.getDeveloperById = exports.getAllDevelopers = exports.createDeveloper = void 0;
const appError_1 = require("../../errors/appError");
const cloudinary_1 = require("../../config/cloudinary");
const developers_validation_1 = require("./developers.validation");
const developers_model_1 = require("./developers.model");
// Only these fields are { en, ar } objects. `status` is a plain string.
const LOCALIZED_FIELDS = ["developerName", "shortDesc"];
// "https://res.cloudinary.com/x/image/upload/v123/folder/abc.png" -> "folder/abc"
const getPublicIdFromUrl = (url) => {
    const match = url.match(/\/upload\/(?:v\d+\/)?(.+)\.[^./]+$/);
    return match ? match[1] : null;
};
const getResourceTypeFromUrl = (url) => url.includes("/video/upload/") ? "video" : "image";
// Works for both images and videos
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
// ?lang=en|ar -> returns plain strings instead of { en, ar }
const localizeDeveloper = (developer, lang) => {
    var _a, _b, _c, _d;
    const obj = typeof developer.toJSON === "function" ? developer.toJSON() : developer;
    if (lang !== "en" && lang !== "ar")
        return obj;
    for (const field of LOCALIZED_FIELDS) {
        obj[field] = (_d = (_b = (_a = obj[field]) === null || _a === void 0 ? void 0 : _a[lang]) !== null && _b !== void 0 ? _b : (_c = obj[field]) === null || _c === void 0 ? void 0 : _c.en) !== null && _d !== void 0 ? _d : "";
    }
    return obj;
};
const createDeveloper = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    try {
        const { developerName, shortDesc, status } = req.body;
        const img = (_a = req.file) === null || _a === void 0 ? void 0 : _a.path; // optional image URL
        const validatedData = developers_validation_1.developerSchema.parse({
            developerName,
            shortDesc,
            img,
            status,
        });
        const existing = yield developers_model_1.Developer.findOne({
            "developerName.en": validatedData.developerName.en,
        });
        if (existing) {
            yield deleteCloudinaryMedia(img);
            return next(new appError_1.appError("Developer already exists", 400));
        }
        const developer = yield developers_model_1.Developer.create(validatedData);
        res.status(201).json({
            success: true,
            statusCode: 201,
            message: "Developer created successfully",
            data: developer,
        });
    }
    catch (error) {
        yield deleteCloudinaryMedia((_b = req.file) === null || _b === void 0 ? void 0 : _b.path);
        next(error);
    }
});
exports.createDeveloper = createDeveloper;
const getAllDevelopers = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const lang = req.query.lang;
        const status = req.query.status;
        // Optional ?status=active|inactive filter
        const filter = {};
        if (status === "active" || status === "inactive") {
            filter.status = status;
        }
        const developers = yield developers_model_1.Developer.find(filter).sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: developers.length > 0
                ? "Developers retrieved successfully"
                : "No developers found",
            data: developers.map((d) => localizeDeveloper(d, lang)),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getAllDevelopers = getAllDevelopers;
const getDeveloperById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const developer = yield developers_model_1.Developer.findById(req.params.id);
        if (!developer) {
            return next(new appError_1.appError("Developer not found", 404));
        }
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Developer retrieved successfully",
            data: localizeDeveloper(developer, req.query.lang),
        });
    }
    catch (error) {
        next(error);
    }
});
exports.getDeveloperById = getDeveloperById;
const updateDeveloperById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d, _e, _f;
    try {
        const existing = yield developers_model_1.Developer.findById(req.params.id);
        if (!existing) {
            yield deleteCloudinaryMedia((_a = req.file) === null || _a === void 0 ? void 0 : _a.path);
            return next(new appError_1.appError("Developer not found", 404));
        }
        const { developerName, shortDesc, status } = req.body;
        const validatedData = developers_validation_1.developerUpdateSchema.parse(Object.assign({ developerName,
            shortDesc,
            status }, (((_b = req.file) === null || _b === void 0 ? void 0 : _b.path) && { img: req.file.path })));
        // Flatten to dot-notation so updating only "ar" doesn't wipe "en"
        const $set = {};
        for (const field of LOCALIZED_FIELDS) {
            const value = validatedData[field];
            if (!value)
                continue;
            Object.keys(value).forEach((lang) => {
                if (value[lang] !== undefined) {
                    $set[`${field}.${lang}`] = value[lang];
                }
            });
        }
        if (validatedData.img)
            $set.img = validatedData.img;
        if (validatedData.status)
            $set.status = validatedData.status;
        if (Object.keys($set).length === 0) {
            yield deleteCloudinaryMedia((_c = req.file) === null || _c === void 0 ? void 0 : _c.path);
            return next(new appError_1.appError("No data provided to update", 400));
        }
        const updated = yield developers_model_1.Developer.findByIdAndUpdate(req.params.id, { $set }, { new: true, runValidators: true });
        if (!updated) {
            yield deleteCloudinaryMedia((_d = req.file) === null || _d === void 0 ? void 0 : _d.path);
            return next(new appError_1.appError("Developer not found", 404));
        }
        // Delete the old image only after a successful DB update
        if (((_e = req.file) === null || _e === void 0 ? void 0 : _e.path) && existing.img) {
            yield deleteCloudinaryMedia(existing.img);
        }
        return res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Developer updated successfully",
            data: updated,
        });
    }
    catch (error) {
        yield deleteCloudinaryMedia((_f = req.file) === null || _f === void 0 ? void 0 : _f.path); // don't orphan the new upload
        next(error);
    }
});
exports.updateDeveloperById = updateDeveloperById;
const deleteDeveloperById = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const developer = yield developers_model_1.Developer.findByIdAndDelete(req.params.id);
        if (!developer) {
            return next(new appError_1.appError("Developer not found", 404));
        }
        yield deleteCloudinaryMedia(developer.img);
        res.status(200).json({
            success: true,
            statusCode: 200,
            message: "Developer deleted successfully",
            data: developer,
        });
    }
    catch (error) {
        next(error);
    }
});
exports.deleteDeveloperById = deleteDeveloperById;
