import { NextFunction, Request, Response } from "express";

import { appError } from "../../errors/appError";
import {
  OurProcessSchema,
  OurProcessUpdateSchema,
} from "./ourProcess.validation";
import { OurProcess } from "./ourProcess.model";

type Lang = "en" | "ar";

const LOCALIZED_FIELDS = [
  "title",
  "subTitle",
  "highlightText",
  "shortDesc",
  "desc",
  "buttonText",
  "buttonLink",
] as const;

const uploadedFiles = (req: Request): Express.Multer.File[] =>
  Array.isArray(req.files) ? req.files : [];

// multer turns title[en] / processSteps[0][title][en] into nested objects/arrays
const pickFromBody = (req: Request) => {
  const body: Record<string, any> = req.body ?? {};
  const data: Record<string, any> = {};

  for (const f of LOCALIZED_FIELDS) {
    if (body[f] !== undefined) data[f] = body[f];
  }

  if (body.processSteps !== undefined) {
    // a single item can arrive as an object instead of an array
    const steps: any[] = (
      Array.isArray(body.processSteps)
        ? body.processSteps
        : Object.values(body.processSteps)
    ).map((s: any) => ({ ...s }));

    // processSteps[i][img] files -> step i (cloudinary returns the url in file.path)
    for (const file of uploadedFiles(req)) {
      const m = file.fieldname.match(/^processSteps\[(\d+)\]\[img\]$/);
      if (m && steps[Number(m[1])]) steps[Number(m[1])].img = file.path;
    }

    data.processSteps = steps;
  }

  return data;
};

const pickBgImg = (req: Request) =>
  uploadedFiles(req).find((f) => f.fieldname === "bgImg")?.path;

// ?lang=en|ar -> plain strings instead of { en, ar }
const pick = (value: any, lang: Lang) => value?.[lang] ?? value?.en ?? "";

const localizeDoc = (doc: any, lang?: string) => {
  const obj = typeof doc.toJSON === "function" ? doc.toJSON() : doc;
  if (lang !== "en" && lang !== "ar") return obj;

  for (const field of LOCALIZED_FIELDS) {
    if (obj[field]) obj[field] = pick(obj[field], lang);
  }
  if (Array.isArray(obj.processSteps)) {
    obj.processSteps = obj.processSteps.map((s: any) => ({
      ...s,
      title: pick(s.title, lang),
      shortDesc: pick(s.shortDesc, lang),
    }));
  }
  return obj;
};

export const createOurProcess = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validated = OurProcessSchema.parse(pickFromBody(req));
    const bgImg = pickBgImg(req);

    if (!bgImg) {
      return next(new appError("Background image is required", 400));
    }

    // single document: only one is allowed, edit it instead
    const existing = await OurProcess.findOne({ isDeleted: { $ne: true } });
    if (existing) {
      return next(
        new appError("Our process already exists, please update it", 400),
      );
    }

    const created = await OurProcess.create({ ...validated, bgImg });

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Our process created successfully",
      data: created,
    });
  } catch (error) {
    next(error);
  }
};

export const getOurProcess = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const lang = req.query.lang as string | undefined;
    const data = await OurProcess.find({ isDeleted: { $ne: true } }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message:
        data.length > 0
          ? "Our process retrieved successfully"
          : "No our process found",
      data: data.map((d) => localizeDoc(d, lang)),
    });
  } catch (error) {
    next(error);
  }
};

export const updateOurProcess = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validated = OurProcessUpdateSchema.parse(pickFromBody(req));
    const bgImg = pickBgImg(req);

    // only set what was actually sent; a new image replaces the old one
    const $set = Object.fromEntries(
      Object.entries({ ...validated, ...(bgImg && { bgImg }) }).filter(
        ([, v]) => v !== undefined,
      ),
    );

    if (Object.keys($set).length === 0) {
      return next(new appError("No data provided to update", 400));
    }

    const updated = await OurProcess.findOneAndUpdate(
      { _id: req.params.id, isDeleted: { $ne: true } },
      { $set },
      { new: true, runValidators: true },
    );

    if (!updated) {
      return next(new appError("Our process not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Our process updated successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteOurProcess = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const deleted = await OurProcess.findOneAndUpdate(
      { _id: req.params.id, isDeleted: { $ne: true } },
      { $set: { isDeleted: true } },
      { new: true },
    );

    if (!deleted) {
      return next(new appError("Our process not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Our process deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
