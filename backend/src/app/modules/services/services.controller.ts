/* eslint-disable no-console */
import { NextFunction, Request, Response } from "express";
import { isValidObjectId } from "mongoose";

import { appError } from "../../errors/appError";
import { cloudinary } from "../../config/cloudinary";
import { cleanHtml } from "../../utils/sanitize.helpers";
import { servicesSchema, servicesUpdateSchema } from "./services.validation";
import { Services } from "./services.model";

type Lang = "en" | "ar";

const LOCALIZED_FIELDS = ["title", "subTitle", "shortDesc", "desc"] as const;
const MEDIA_FIELDS = ["HangingImages", "SliderImages"] as const;

// ---------- Cloudinary helpers ----------

const getPublicIdFromUrl = (url: string): string | null => {
  const match = url.match(/\/upload\/(?:v\d+\/)?(.+)\.[^./]+$/);
  return match ? match[1] : null;
};

// existingHangingImages / existingSliderImages arrive as JSON strings
const parseUrlList = (raw: unknown): string[] | undefined => {
  if (raw === undefined) return undefined; // field not sent -> leave images alone
  try {
    const parsed = JSON.parse(String(raw));
    return Array.isArray(parsed)
      ? parsed.filter((u): u is string => typeof u === "string")
      : undefined;
  } catch {
    return undefined;
  }
};

const getResourceTypeFromUrl = (url: string): "image" | "video" =>
  url.includes("/video/upload/") ? "video" : "image";

const deleteCloudinaryMedia = async (url?: string) => {
  if (!url) return;
  try {
    const publicId = getPublicIdFromUrl(url);
    if (publicId) {
      await cloudinary.uploader.destroy(publicId, {
        resource_type: getResourceTypeFromUrl(url),
      });
    }
  } catch (err) {
    console.error("Cloudinary media deletion failed:", err);
  }
};

const deleteMany = async (urls: (string | undefined)[]) => {
  await Promise.all(urls.map((u) => deleteCloudinaryMedia(u)));
};

// ---------- Request helpers ----------

type UploadedFiles = { [field: string]: Express.Multer.File[] };

const getFiles = (req: Request): UploadedFiles =>
  (req.files as UploadedFiles | undefined) ?? {};

const getPaths = (req: Request, name: string): string[] =>
  (getFiles(req)[name] ?? []).map((f) => f.path);

const allUploadedPaths = (req: Request): string[] =>
  Object.values(getFiles(req))
    .flat()
    .map((f) => f.path);

// localized text arrives as title[en] / title[ar] (multer nests them)
const readBody = (body: Record<string, any> = {}) =>
  Object.fromEntries(
    [...LOCALIZED_FIELDS, "status", "isDeleted"].map((f) => [f, body[f]]),
  );

// ---------- Localization for ?lang=en|ar ----------

const pick = (value: any, lang: Lang) => value?.[lang] || value?.en || "";

const localizeService = (doc: any, lang?: string) => {
  const obj = typeof doc.toJSON === "function" ? doc.toJSON() : doc;
  if (lang !== "en" && lang !== "ar") return obj;

  for (const field of LOCALIZED_FIELDS) {
    if (obj[field]) obj[field] = pick(obj[field], lang);
  }
  return obj;
};

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// ---------- Controllers ----------

export const createService = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const uploaded = allUploadedPaths(req);
  try {
    const validated = servicesSchema.parse({
      ...readBody(req.body),
      HangingImages: getPaths(req, "HangingImages"),
      SliderImages: getPaths(req, "SliderImages"),
    });

    const duplicate = await Services.exists({
      "title.en": validated.title.en,
      isDeleted: { $ne: true },
    });
    if (duplicate) {
      await deleteMany(uploaded);
      return next(new appError("Service already exists", 400));
    }

    validated.desc = {
      en: cleanHtml(validated.desc.en),
      ar: cleanHtml(validated.desc.ar),
    };

    const created = await Services.create(validated);

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Service created successfully",
      data: created,
    });
  } catch (error) {
    await deleteMany(uploaded); // don't orphan uploads
    next(error);
  }
};

export const getAllServices = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const lang = req.query.lang as string | undefined;
    const status = req.query.status as string | undefined;
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);

    const filter: Record<string, unknown> = { isDeleted: { $ne: true } };
    if (status === "active" || status === "inactive") filter.status = status;

    const search = (req.query.search as string | undefined)?.trim();
    if (search) {
      const regex = new RegExp(escapeRegex(search), "i");
      filter.$or = [{ "title.en": regex }, { "title.ar": regex }];
    }

    const [data, total] = await Promise.all([
      Services.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Services.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message:
        data.length > 0
          ? "Services retrieved successfully"
          : "No services found",
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
      data: data.map((d) => localizeService(d, lang)),
    });
  } catch (error) {
    next(error);
  }
};

export const getServiceById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return next(new appError("Service not found", 404));
    }

    const service = await Services.findOne({
      _id: id,
      isDeleted: { $ne: true },
    });
    if (!service) {
      return next(new appError("Service not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Service retrieved successfully",
      data: localizeService(service, req.query.lang as string | undefined),
    });
  } catch (error) {
    next(error);
  }
};

export const updateService = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const uploaded = allUploadedPaths(req);
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      await deleteMany(uploaded);
      return next(new appError("Service not found", 404));
    }

    const existing = await Services.findById(id);
    if (!existing) {
      await deleteMany(uploaded);
      return next(new appError("Service not found", 404));
    }

    // text fields / status only; images are handled separately below
    const validated = servicesUpdateSchema.parse(readBody(req.body));

    // Dot-notation so updating only "ar" doesn't wipe "en"
    const $set: Record<string, unknown> = {};
    for (const field of LOCALIZED_FIELDS) {
      const value = validated[field];
      if (!value) continue;
      (Object.keys(value) as Lang[]).forEach((lang) => {
        const text = value[lang];
        if (text === undefined) return;
        $set[`${field}.${lang}`] = field === "desc" ? cleanHtml(text) : text;
      });
    }

    // Final images = kept saved images + newly uploaded ones
    const keptFromClient: Record<
      (typeof MEDIA_FIELDS)[number],
      string[] | undefined
    > = {
      HangingImages: parseUrlList(req.body.existingHangingImages),
      SliderImages: parseUrlList(req.body.existingSliderImages),
    };

    const removed: string[] = [];
    for (const field of MEDIA_FIELDS) {
      const current = (existing.get(field) as string[]) ?? [];
      const kept = keptFromClient[field];
      const added = getPaths(req, field);

      if (kept === undefined && added.length === 0) continue; // nothing to change

      // only keep URLs that really belong to this service
      const keptValid =
        kept === undefined ? current : current.filter((u) => kept.includes(u));

      $set[field] = [...keptValid, ...added];
      removed.push(...current.filter((u) => !keptValid.includes(u)));
    }

    if (validated.status) $set.status = validated.status;
    if (validated.isDeleted !== undefined) $set.isDeleted = validated.isDeleted;

    if (Object.keys($set).length === 0) {
      await deleteMany(uploaded);
      return next(new appError("No data provided to update", 400));
    }

    const updated = await Services.findByIdAndUpdate(
      id,
      { $set },
      { new: true, runValidators: true },
    );

    if (!updated) {
      await deleteMany(uploaded);
      return next(new appError("Service not found", 404));
    }

    // Delete removed media only after a successful DB update
    await deleteMany(removed);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Service updated successfully",
      data: updated,
    });
  } catch (error) {
    await deleteMany(uploaded); // don't orphan new uploads
    next(error);
  }
};

export const deleteService = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return next(new appError("Service not found", 404));
    }

    const service = await Services.findByIdAndDelete(id);
    if (!service) {
      return next(new appError("Service not found", 404));
    }

    await deleteMany([...service.HangingImages, ...service.SliderImages]);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Service deleted successfully",
      data: service,
    });
  } catch (error) {
    next(error);
  }
};
