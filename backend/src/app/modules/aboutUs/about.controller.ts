import { NextFunction, Request, Response } from "express";
import { AboutUs } from "./about.model";
import { aboutUsSchema, aboutUsUpdateSchema } from "./about.validation";
import { appError } from "../../errors/appError";

type Lang = "en" | "ar";

const LOCALIZED_FIELDS = [
  "title",
  "subTitle",
  "shortDesc",
  "missionTitle",
  "missionSubTitle",
  "mission",
  "vision",
  "highlightsTitle",
] as const;

// multer turns title[en] / values[0][title][en] into nested objects/arrays
const pickFromBody = (body: Record<string, any> = {}) =>
  Object.fromEntries([...LOCALIZED_FIELDS, "values"].map((f) => [f, body[f]]));

// ?lang=en|ar -> plain strings instead of { en, ar }
const pick = (value: any, lang: Lang) => value?.[lang] ?? value?.en ?? "";

const localizeDoc = (doc: any, lang?: string) => {
  const obj = typeof doc.toJSON === "function" ? doc.toJSON() : doc;
  if (lang !== "en" && lang !== "ar") return obj;

  for (const field of LOCALIZED_FIELDS) {
    if (obj[field]) obj[field] = pick(obj[field], lang);
  }
  obj.values = (obj.values ?? []).map((v: any) => ({
    title: pick(v.title, lang),
    desc: pick(v.desc, lang),
  }));
  return obj;
};

export const createAboutUs = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validateData = aboutUsSchema.parse(pickFromBody(req.body));

    const existing = await AboutUs.findOne({
      "title.en": validateData.title.en,
      isDeleted: { $ne: true },
    });

    if (existing) {
      return next(new appError("About Us already exists", 400));
    }

    const created = await AboutUs.create(validateData);

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "About Us created successfully",
      data: created,
    });
  } catch (error) {
    next(error);
  }
};

export const getAboutUs = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const lang = req.query.lang as string | undefined;
    const data = await AboutUs.find({ isDeleted: { $ne: true } }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message:
        data.length > 0
          ? "About us retrieved successfully"
          : "No about us found",
      data: data.map((d) => localizeDoc(d, lang)),
    });
  } catch (error) {
    next(error);
  }
};

export const updateAboutUs = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validated = aboutUsUpdateSchema.parse(pickFromBody(req.body));

    // Dot-notation so updating only "ar" doesn't wipe "en"
    const $set: Record<string, unknown> = {};
    for (const field of LOCALIZED_FIELDS) {
      const value = validated[field];
      if (!value) continue;
      (Object.keys(value) as Lang[]).forEach((lang) => {
        if (value[lang] !== undefined) {
          $set[`${field}.${lang}`] = value[lang];
        }
      });
    }
    if (validated.values) $set.values = validated.values;

    if (Object.keys($set).length === 0) {
      return next(new appError("No data provided to update", 400));
    }

    const updated = await AboutUs.findOneAndUpdate(
      { _id: req.params.id, isDeleted: { $ne: true } },
      { $set },
      { new: true, runValidators: true },
    );

    if (!updated) {
      return next(new appError("About us not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "About us updated successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};
