import { NextFunction, Request, Response } from "express";
import { SlidingText } from "./slidingText.model";
import {
  SlidingTextSchema,
  SlidingTextUpdateSchema,
} from "./slidingText.validation";
import { appError } from "../../errors/appError";

type Lang = "en" | "ar";

// multer turns values[0][en] into a nested array of objects
const pickFromBody = (body: Record<string, any> = {}) => {
  let values = body.values;
  // a single item can arrive as an object instead of an array
  if (values && !Array.isArray(values)) {
    values = Object.values(values);
  }
  return { values };
};

// ?lang=en|ar -> plain strings instead of { en, ar }
const pick = (value: any, lang: Lang) => value?.[lang] ?? value?.en ?? "";

const localizeDoc = (doc: any, lang?: string) => {
  const obj = typeof doc.toJSON === "function" ? doc.toJSON() : doc;
  if (lang !== "en" && lang !== "ar") return obj;

  if (Array.isArray(obj.values)) {
    obj.values = obj.values.map((v: any) => pick(v, lang));
  }
  return obj;
};

export const createSlidingText = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validated = SlidingTextSchema.parse(pickFromBody(req.body));

    // single document: only one is allowed, edit it instead
    const existing = await SlidingText.findOne({ isDeleted: { $ne: true } });
    if (existing) {
      return next(
        new appError("Sliding text already exists, please update it", 400),
      );
    }

    const created = await SlidingText.create(validated);

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Sliding text created successfully",
      data: created,
    });
  } catch (error) {
    next(error);
  }
};

export const getSlidingText = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const lang = req.query.lang as string | undefined;
    const data = await SlidingText.find({ isDeleted: { $ne: true } }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message:
        data.length > 0
          ? "Sliding text retrieved successfully"
          : "No sliding text found",
      data: data.map((d) => localizeDoc(d, lang)),
    });
  } catch (error) {
    next(error);
  }
};

export const updateSlidingText = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validated = SlidingTextUpdateSchema.parse(pickFromBody(req.body));

    // the page sends the full list, so replace the whole array
    const updated = await SlidingText.findOneAndUpdate(
      { _id: req.params.id, isDeleted: { $ne: true } },
      { $set: { values: validated.values } },
      { new: true, runValidators: true },
    );

    if (!updated) {
      return next(new appError("Sliding text not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Sliding text updated successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteSlidingText = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const deleted = await SlidingText.findOneAndUpdate(
      { _id: req.params.id, isDeleted: { $ne: true } },
      { $set: { isDeleted: true } },
      { new: true },
    );

    if (!deleted) {
      return next(new appError("Sliding text not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Sliding text deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
