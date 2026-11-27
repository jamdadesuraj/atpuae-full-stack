import { NextFunction, Request, Response } from "express";

import { appError } from "../../errors/appError";
import {
  TestimonialsSchema,
  TestimonialsUpdateSchema,
} from "./testimonials.validation";
import { Testimonials } from "./testimonials.model";

type Lang = "en" | "ar";

const LOCALIZED_FIELDS = ["clientName", "designation", "message"] as const;
const PLAIN_FIELDS = ["rating", "status"] as const;

// multer turns clientName[en] into a nested object
const pickFromBody = (body: Record<string, any> = {}) => {
  const data: Record<string, any> = {};
  for (const f of [...LOCALIZED_FIELDS, ...PLAIN_FIELDS]) {
    if (body[f] !== undefined) data[f] = body[f];
  }
  return data;
};

// ?lang=en|ar -> plain strings instead of { en, ar }
const pick = (value: any, lang: Lang) => value?.[lang] ?? value?.en ?? "";

const localizeDoc = (doc: any, lang?: string) => {
  const obj = typeof doc.toJSON === "function" ? doc.toJSON() : doc;
  if (lang !== "en" && lang !== "ar") return obj;

  for (const field of LOCALIZED_FIELDS) {
    if (obj[field]) obj[field] = pick(obj[field], lang);
  }
  return obj;
};

export const createTestimonial = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validated = TestimonialsSchema.parse(pickFromBody(req.body));

    // cloudinary returns the url in file.path
    const image = req.file?.path;
    if (!image) {
      return next(new appError("Client image is required", 400));
    }

    const created = await Testimonials.create({ ...validated, image });

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Testimonial created successfully",
      data: created,
    });
  } catch (error) {
    next(error);
  }
};

export const getTestimonials = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const lang = req.query.lang as string | undefined;
    const status = req.query.status as string | undefined;

    // ?status=active for the public site; the admin panel omits it to see everything
    const filter: Record<string, any> = { isDeleted: { $ne: true } };
    if (status === "active" || status === "inactive") filter.status = status;

    const data = await Testimonials.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message:
        data.length > 0
          ? "Testimonials retrieved successfully"
          : "No testimonials found",
      data: data.map((d) => localizeDoc(d, lang)),
    });
  } catch (error) {
    next(error);
  }
};

export const updateTestimonial = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validated = TestimonialsUpdateSchema.parse(pickFromBody(req.body));
    const image = req.file?.path;

    // only set what was actually sent; a new image replaces the old one
    const $set = Object.fromEntries(
      Object.entries({ ...validated, ...(image && { image }) }).filter(
        ([, v]) => v !== undefined,
      ),
    );

    if (Object.keys($set).length === 0) {
      return next(new appError("No data provided to update", 400));
    }

    const updated = await Testimonials.findOneAndUpdate(
      { _id: req.params.id, isDeleted: { $ne: true } },
      { $set },
      { new: true, runValidators: true },
    );

    if (!updated) {
      return next(new appError("Testimonial not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Testimonial updated successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteTestimonial = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const deleted = await Testimonials.findOneAndUpdate(
      { _id: req.params.id, isDeleted: { $ne: true } },
      { $set: { isDeleted: true } },
      { new: true },
    );

    if (!deleted) {
      return next(new appError("Testimonial not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Testimonial deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
