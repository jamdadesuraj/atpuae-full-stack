import { NextFunction, Request, Response } from "express";

import { appError } from "../../errors/appError";
import { SEO_PAGES, SeoPage } from "./seoPages.interface";
import { Seo } from "./seopages.model";
import { SeoSchema } from "./seoPages.validation";

type Lang = "en" | "ar";

// accepts unknown so it works with express params typed as string | string[]
const isSeoPage = (p: unknown): p is SeoPage =>
  typeof p === "string" && (SEO_PAGES as readonly string[]).includes(p);

// ?lang=en|ar -> single string, ignores arrays like ?lang=en&lang=ar
const getLang = (value: unknown): string | undefined =>
  typeof value === "string" ? value : undefined;

// plain strings instead of { en, ar }
const pick = (value: any, lang: Lang) => value?.[lang] ?? value?.en ?? "";

const localizeDoc = (doc: any, lang?: string) => {
  const obj = typeof doc.toJSON === "function" ? doc.toJSON() : doc;
  if (lang !== "en" && lang !== "ar") return obj;

  obj.title = pick(obj.title, lang);
  obj.subTitle = pick(obj.subTitle, lang);
  return obj;
};

// admin: all pages
export const getSeo = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const lang = getLang(req.query.lang);
    const data = await Seo.find();

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: data.length > 0 ? "SEO retrieved successfully" : "No SEO found",
      data: data.map((d) => localizeDoc(d, lang)),
    });
  } catch (error) {
    next(error);
  }
};

// public site: one page, e.g. GET /seo/about-us?lang=ar
export const getSeoByPage = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const page = String(req.params.page);
    if (!isSeoPage(page)) {
      return next(new appError("Invalid page", 400));
    }

    const lang = getLang(req.query.lang);
    const doc = await Seo.findOne({ page });
    if (!doc) {
      return next(new appError("SEO not found for this page", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "SEO retrieved successfully",
      data: localizeDoc(doc, lang),
    });
  } catch (error) {
    next(error);
  }
};

// create or update the SEO of one page
export const saveSeo = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const page = String(req.params.page);
    if (!isSeoPage(page)) {
      return next(new appError("Invalid page", 400));
    }

    const validated = SeoSchema.parse({
      title: req.body?.title,
      subTitle: req.body?.subTitle,
    });

    // cloudinary returns the url in file.path
    const file = req.file;
    const existing = await Seo.findOne({ page });

    if (!existing && !file) {
      return next(new appError("Image or video is required", 400));
    }

    const media = file
      ? {
          media: file.path,
          mediaType: file.mimetype.startsWith("video/") ? "video" : "image",
        }
      : {};

    const saved = await Seo.findOneAndUpdate(
      { page },
      { $set: { ...validated, ...media } },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    );

    res.status(existing ? 200 : 201).json({
      success: true,
      statusCode: existing ? 200 : 201,
      message: existing
        ? "SEO updated successfully"
        : "SEO created successfully",
      data: saved,
    });
  } catch (error) {
    next(error);
  }
};
