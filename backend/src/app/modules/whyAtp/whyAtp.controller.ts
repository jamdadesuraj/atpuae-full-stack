import { NextFunction, Request, Response } from "express";

import { appError } from "../../errors/appError";
import { WhyAtpSchema, WhyAtpUpdateSchema } from "./whyAtp.validation";
import { WhyAtp } from "./whyAtp.model";

type Lang = "en" | "ar";

const LOCALIZED_FIELDS = ["badgeText", "heading", "desc"] as const;

const uploadedFiles = (req: Request): Express.Multer.File[] =>
  Array.isArray(req.files) ? req.files : [];

// multer turns badgeText[en] / points[0][title][en] into nested objects/arrays
const pickFromBody = (req: Request) => {
  const body: Record<string, any> = req.body ?? {};
  const data: Record<string, any> = {};

  for (const f of LOCALIZED_FIELDS) {
    if (body[f] !== undefined) data[f] = body[f];
  }

  if (body.points !== undefined) {
    // a single item can arrive as an object instead of an array
    const points: any[] = (
      Array.isArray(body.points) ? body.points : Object.values(body.points)
    ).map((p: any) => ({ ...p }));

    // points[i][icon] files -> point i (cloudinary returns the url in file.path)
    for (const file of uploadedFiles(req)) {
      const m = file.fieldname.match(/^points\[(\d+)\]\[icon\]$/);
      if (m && points[Number(m[1])]) points[Number(m[1])].icon = file.path;
    }

    data.points = points;
  }

  return data;
};

const pickMainImg = (req: Request) =>
  uploadedFiles(req).find((f) => f.fieldname === "mainImg")?.path;

// ?lang=en|ar -> plain strings instead of { en, ar }
const pick = (value: any, lang: Lang) => value?.[lang] ?? value?.en ?? "";

const localizeDoc = (doc: any, lang?: string) => {
  const obj = typeof doc.toJSON === "function" ? doc.toJSON() : doc;
  if (lang !== "en" && lang !== "ar") return obj;

  for (const field of LOCALIZED_FIELDS) {
    if (obj[field]) obj[field] = pick(obj[field], lang);
  }
  if (Array.isArray(obj.points)) {
    obj.points = obj.points.map((p: any) => ({
      ...p,
      title: pick(p.title, lang),
      desc: pick(p.desc, lang),
    }));
  }
  return obj;
};

export const createWhyAtp = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validated = WhyAtpSchema.parse(pickFromBody(req));
    const mainImg = pickMainImg(req);

    if (!mainImg) {
      return next(new appError("Main image is required", 400));
    }

    // single document: only one is allowed, edit it instead
    const existing = await WhyAtp.findOne({ isDeleted: { $ne: true } });
    if (existing) {
      return next(
        new appError("Why ATP already exists, please update it", 400),
      );
    }

    const created = await WhyAtp.create({ ...validated, mainImg });

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Why ATP created successfully",
      data: created,
    });
  } catch (error) {
    next(error);
  }
};

export const getWhyAtp = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const lang = req.query.lang as string | undefined;
    const data = await WhyAtp.find({ isDeleted: { $ne: true } }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message:
        data.length > 0 ? "Why ATP retrieved successfully" : "No why ATP found",
      data: data.map((d) => localizeDoc(d, lang)),
    });
  } catch (error) {
    next(error);
  }
};

export const updateWhyAtp = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validated = WhyAtpUpdateSchema.parse(pickFromBody(req));
    const mainImg = pickMainImg(req);

    // only set what was actually sent; a new image replaces the old one
    const $set = Object.fromEntries(
      Object.entries({ ...validated, ...(mainImg && { mainImg }) }).filter(
        ([, v]) => v !== undefined,
      ),
    );

    if (Object.keys($set).length === 0) {
      return next(new appError("No data provided to update", 400));
    }

    const updated = await WhyAtp.findOneAndUpdate(
      { _id: req.params.id, isDeleted: { $ne: true } },
      { $set },
      { new: true, runValidators: true },
    );

    if (!updated) {
      return next(new appError("Why ATP not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Why ATP updated successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteWhyAtp = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const deleted = await WhyAtp.findOneAndUpdate(
      { _id: req.params.id, isDeleted: { $ne: true } },
      { $set: { isDeleted: true } },
      { new: true },
    );

    if (!deleted) {
      return next(new appError("Why ATP not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Why ATP deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
