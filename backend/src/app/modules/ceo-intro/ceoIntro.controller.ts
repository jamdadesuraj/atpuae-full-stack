import { NextFunction, Request, Response } from "express";

import { appError } from "../../errors/appError";
import { CEOIntroSchema, CEOIntroUpdateSchema } from "./ceoIntro.validation";
import { CEOIntro } from "./ceoIntro.model";

type Lang = "en" | "ar";

const LOCALIZED_FIELDS = [
  "title",
  "subTitle",
  "highlightText",
  "shortDesc",
  "desc",
  "quote",
  "ceoName",
  "designation",
  "presentLabel",
] as const;

// multer turns title[en] / locations[0][en] into nested objects and arrays
const pickFromBody = (body: Record<string, any> = {}) => {
  const data: Record<string, any> = {};

  for (const f of LOCALIZED_FIELDS) {
    if (body[f] !== undefined) data[f] = body[f];
  }

  if (body.locations !== undefined) {
    // a single item can arrive as an object instead of an array
    data.locations = Array.isArray(body.locations)
      ? body.locations
      : Object.values(body.locations);
  }

  return data;
};

// uploaded files (cloudinary returns the url in file.path)
const pickMedia = (req: Request) => {
  const files = (req.files ?? {}) as Record<string, Express.Multer.File[]>;
  const media: { ceoImg?: string; bgImg?: string; video?: string } = {};

  if (files.ceoImg?.[0]) media.ceoImg = files.ceoImg[0].path;
  if (files.bgImg?.[0]) media.bgImg = files.bgImg[0].path;
  if (files.video?.[0]) media.video = files.video[0].path;

  return media;
};

// ?lang=en|ar -> plain strings instead of { en, ar }
const pick = (value: any, lang: Lang) => value?.[lang] ?? value?.en ?? "";

const localizeDoc = (doc: any, lang?: string) => {
  const obj = typeof doc.toJSON === "function" ? doc.toJSON() : doc;
  if (lang !== "en" && lang !== "ar") return obj;

  for (const field of LOCALIZED_FIELDS) {
    if (obj[field]) obj[field] = pick(obj[field], lang);
  }
  if (Array.isArray(obj.locations)) {
    obj.locations = obj.locations.map((l: any) => pick(l, lang));
  }
  return obj;
};

export const createCEOIntro = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validated = CEOIntroSchema.parse(pickFromBody(req.body));
    const media = pickMedia(req);

    if (!media.ceoImg || !media.bgImg) {
      return next(
        new appError("Both CEO image and background image are required", 400),
      );
    }

    // single document: only one is allowed, edit it instead
    const existing = await CEOIntro.findOne({ isDeleted: { $ne: true } });
    if (existing) {
      return next(
        new appError("CEO intro already exists, please update it", 400),
      );
    }

    const created = await CEOIntro.create({ ...validated, ...media });

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "CEO intro created successfully",
      data: created,
    });
  } catch (error) {
    next(error);
  }
};

export const getCEOIntro = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const lang = req.query.lang as string | undefined;
    const data = await CEOIntro.find({ isDeleted: { $ne: true } }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message:
        data.length > 0
          ? "CEO intro retrieved successfully"
          : "No CEO intro found",
      data: data.map((d) => localizeDoc(d, lang)),
    });
  } catch (error) {
    next(error);
  }
};

export const updateCEOIntro = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validated = CEOIntroUpdateSchema.parse(pickFromBody(req.body));
    const media = pickMedia(req);

    // only set what was actually sent; a new file replaces the old one
    const $set = Object.fromEntries(
      Object.entries({ ...validated, ...media }).filter(
        ([, v]) => v !== undefined,
      ),
    );

    if (Object.keys($set).length === 0) {
      return next(new appError("No data provided to update", 400));
    }

    const updated = await CEOIntro.findOneAndUpdate(
      { _id: req.params.id, isDeleted: { $ne: true } },
      { $set },
      { new: true, runValidators: true },
    );

    if (!updated) {
      return next(new appError("CEO intro not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "CEO intro updated successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteCEOIntro = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const deleted = await CEOIntro.findOneAndUpdate(
      { _id: req.params.id, isDeleted: { $ne: true } },
      { $set: { isDeleted: true } },
      { new: true },
    );

    if (!deleted) {
      return next(new appError("CEO intro not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "CEO intro deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
