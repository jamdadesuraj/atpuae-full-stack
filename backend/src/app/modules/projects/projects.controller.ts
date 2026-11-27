/* eslint-disable no-console */
import { NextFunction, Request, Response } from "express";
import { isValidObjectId } from "mongoose";

import { appError } from "../../errors/appError";
import { cloudinary } from "../../config/cloudinary";
import { cleanHtml } from "../../utils/sanitize.helpers";
import { parseJson } from "../../utils/cloudinary.helpers";
import { projectSchema, projectUpdateSchema } from "./projects.validation";
import { Projects } from "./projects.model";

type Lang = "en" | "ar";

const LOCALIZED_FIELDS = [
  "title",
  "subTitle",
  "brandName",
  "shortDesc",
  "desc",
] as const;

const ARRAY_FIELDS = [
  "tags",
  "amenities",
  "numberofUnits",
  "avalibleUnits",
] as const;

const MEDIA_FIELDS = ["img", "logo", "video"] as const;

const UNIT_FIELDS = [
  "Community",
  "PropertyName",
  "UnitType",
  "View",
  "UnitCode",
  "Bedroom",
] as const;

// ---------- Cloudinary helpers (images and videos) ----------

const getPublicIdFromUrl = (url: string): string | null => {
  const match = url.match(/\/upload\/(?:v\d+\/)?(.+)\.[^./]+$/);
  return match ? match[1] : null;
};

const getResourceTypeFromUrl = (url: string): "image" | "video" =>
  url.includes("/video/upload/") ? "video" : "image";

const deleteCloudinaryMedia = async (url?: string) => {
  // old data may hold plain (non-Cloudinary) URLs: nothing to delete there
  if (!url || !url.includes("res.cloudinary.com")) return;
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
  // the same URL can appear twice (en + ar), so de-duplicate first
  const unique = Array.from(new Set(urls.filter(Boolean))) as string[];
  await Promise.all(unique.map((u) => deleteCloudinaryMedia(u)));
};

// ---------- Request helpers ----------

type UploadedFiles = { [field: string]: Express.Multer.File[] };

const getFiles = (req: Request): UploadedFiles =>
  (req.files as UploadedFiles | undefined) ?? {};

const getFile = (req: Request, name: string) => getFiles(req)[name]?.[0]?.path;

const allUploadedPaths = (req: Request): string[] =>
  Object.values(getFiles(req))
    .flat()
    .map((f) => f.path);

// attaches uploaded amenity images (matched by fileIndex) to their amenity
const resolveAmenities = (amenities: any, req: Request) => {
  if (!Array.isArray(amenities)) return amenities;
  const files = getFiles(req).amenityImages ?? [];

  return amenities.map(({ fileIndex, ...a }: any) => {
    const url =
      typeof fileIndex === "number" ? files[fileIndex]?.path : undefined;
    return { ...a, img: url ? { en: url, ar: url } : a.img };
  });
};

const amenityUrls = (list: any[] = []): string[] =>
  list.flatMap((a) => [a?.img?.en, a?.img?.ar]).filter(Boolean);

// localized text comes as title[en] / title[ar] (multer nests them);
// arrays come as JSON strings in form-data
const readBody = (req: Request) => {
  const body: Record<string, any> = req.body ?? {};
  const parsed = Object.fromEntries(
    ARRAY_FIELDS.map((f) => [f, parseJson(body[f], f)]),
  );

  return {
    ...Object.fromEntries(
      [...LOCALIZED_FIELDS, "status"].map((f) => [f, body[f]]),
    ),
    ...parsed,
    amenities: resolveAmenities(parsed.amenities, req),
  };
};

// ---------- Localization for ?lang=en|ar ----------

const pick = (value: any, lang: Lang) => value?.[lang] || value?.en || "";

const localizeProject = (doc: any, lang?: string) => {
  const obj = typeof doc.toJSON === "function" ? doc.toJSON() : doc;
  if (lang !== "en" && lang !== "ar") return obj;

  for (const field of LOCALIZED_FIELDS) {
    if (obj[field]) obj[field] = pick(obj[field], lang);
  }
  obj.tags = (obj.tags ?? []).map((t: any) => ({ name: pick(t.name, lang) }));
  obj.amenities = (obj.amenities ?? []).map((a: any) => ({
    name: pick(a.name, lang),
    img: pick(a.img, lang),
  }));
  obj.numberofUnits = (obj.numberofUnits ?? []).map((n: any) => ({
    label: pick(n.label, lang),
    count: pick(n.count, lang),
  }));
  obj.avalibleUnits = (obj.avalibleUnits ?? []).map((u: any) => ({
    ...Object.fromEntries(UNIT_FIELDS.map((f) => [f, pick(u[f], lang)])),
    Status: u.Status,
  }));
  return obj;
};

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// ---------- Controllers ----------

export const createProject = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const uploaded = allUploadedPaths(req);
  try {
    const img = getFile(req, "img");
    const logo = getFile(req, "logo");
    const video = getFile(req, "video");

    if (!img || !logo || !video) {
      await deleteMany(uploaded);
      return next(
        new appError("img, logo and video files are all required", 400),
      );
    }

    const validated = projectSchema.parse({
      ...readBody(req),
      img,
      logo,
      video,
    });

    const duplicate = await Projects.exists({
      "title.en": validated.title.en,
      isDeleted: { $ne: true },
    });
    if (duplicate) {
      await deleteMany(uploaded);
      return next(new appError("Project already exists", 400));
    }

    validated.desc = {
      en: cleanHtml(validated.desc.en),
      ar: cleanHtml(validated.desc.ar),
    };

    const created = await Projects.create(validated);

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Project created successfully",
      data: created,
    });
  } catch (error) {
    await deleteMany(uploaded); // don't orphan uploads
    next(error);
  }
};

export const getAllProjects = async (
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
      Projects.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Projects.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message:
        data.length > 0
          ? "Projects retrieved successfully"
          : "No projects found",
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
      data: data.map((d) => localizeProject(d, lang)),
    });
  } catch (error) {
    next(error);
  }
};

export const getProjectById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return next(new appError("Project not found", 404));
    }

    const project = await Projects.findOne({
      _id: id,
      isDeleted: { $ne: true },
    });
    if (!project) {
      return next(new appError("Project not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Project retrieved successfully",
      data: localizeProject(project, req.query.lang as string | undefined),
    });
  } catch (error) {
    next(error);
  }
};

export const updateProject = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const uploaded = allUploadedPaths(req);
  try {
    const existing = await Projects.findById(req.params.id);
    if (!existing) {
      await deleteMany(uploaded);
      return next(new appError("Project not found", 404));
    }

    const validated = projectUpdateSchema.parse({
      ...readBody(req),
      img: getFile(req, "img"),
      logo: getFile(req, "logo"),
      video: getFile(req, "video"),
    });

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
    for (const field of ARRAY_FIELDS) {
      if (validated[field]) $set[field] = validated[field];
    }
    for (const field of MEDIA_FIELDS) {
      if (validated[field]) $set[field] = validated[field];
    }
    if (validated.status) $set.status = validated.status;
    if (validated.isDeleted !== undefined) $set.isDeleted = validated.isDeleted;

    if (Object.keys($set).length === 0) {
      await deleteMany(uploaded);
      return next(new appError("No data provided to update", 400));
    }

    const updated = await Projects.findByIdAndUpdate(
      req.params.id,
      { $set },
      { new: true, runValidators: true },
    );

    if (!updated) {
      await deleteMany(uploaded);
      return next(new appError("Project not found", 404));
    }

    // Delete replaced media only after a successful DB update
    const replaced: (string | undefined)[] = MEDIA_FIELDS.filter(
      (f) => validated[f],
    ).map((f) => existing.get(f));

    // amenity images that were replaced or removed
    if (validated.amenities) {
      const keep = new Set(amenityUrls(validated.amenities));
      const before = amenityUrls(existing.toObject().amenities as any[]);
      replaced.push(...before.filter((u) => !keep.has(u)));
    }

    await deleteMany(replaced);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Project updated successfully",
      data: updated,
    });
  } catch (error) {
    await deleteMany(uploaded); // don't orphan new uploads
    next(error);
  }
};

export const deleteProject = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const project = await Projects.findByIdAndDelete(req.params.id);

    if (!project) {
      return next(new appError("Project not found", 404));
    }

    await deleteMany([
      project.img,
      project.logo,
      project.video,
      ...amenityUrls(project.toObject().amenities as any[]),
    ]);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Project deleted successfully",
      data: project,
    });
  } catch (error) {
    next(error);
  }
};
