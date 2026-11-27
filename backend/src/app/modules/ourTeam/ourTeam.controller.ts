import { NextFunction, Request, Response } from "express";

import { appError } from "../../errors/appError";
import { OurTeamSchema, OurTeamUpdateSchema } from "./ourTeam.validation";
import { OurTeam } from "./ourTeam.model";

type Lang = "en" | "ar";

const LOCALIZED_FIELDS = ["name", "designation", "shortDesc"] as const;

// multer turns name[en] into a nested object
const pickFromBody = (body: Record<string, any> = {}) => {
  const data: Record<string, any> = {};
  for (const f of LOCALIZED_FIELDS) {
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

export const createOurTeam = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validated = OurTeamSchema.parse(pickFromBody(req.body));

    // cloudinary returns the url in file.path
    const img = req.file?.path;
    if (!img) {
      return next(new appError("Team member image is required", 400));
    }

    const created = await OurTeam.create({ ...validated, img });

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Team member created successfully",
      data: created,
    });
  } catch (error) {
    next(error);
  }
};

export const getOurTeam = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const lang = req.query.lang as string | undefined;
    // oldest first, so members show in the order they were added
    const data = await OurTeam.find({ isDeleted: { $ne: true } }).sort({
      createdAt: 1,
    });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message:
        data.length > 0
          ? "Team members retrieved successfully"
          : "No team members found",
      data: data.map((d) => localizeDoc(d, lang)),
    });
  } catch (error) {
    next(error);
  }
};

export const updateOurTeam = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validated = OurTeamUpdateSchema.parse(pickFromBody(req.body));
    const img = req.file?.path;

    // only set what was actually sent; a new image replaces the old one
    const $set = Object.fromEntries(
      Object.entries({ ...validated, ...(img && { img }) }).filter(
        ([, v]) => v !== undefined,
      ),
    );

    if (Object.keys($set).length === 0) {
      return next(new appError("No data provided to update", 400));
    }

    const updated = await OurTeam.findOneAndUpdate(
      { _id: req.params.id, isDeleted: { $ne: true } },
      { $set },
      { new: true, runValidators: true },
    );

    if (!updated) {
      return next(new appError("Team member not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Team member updated successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteOurTeam = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const deleted = await OurTeam.findOneAndUpdate(
      { _id: req.params.id, isDeleted: { $ne: true } },
      { $set: { isDeleted: true } },
      { new: true },
    );

    if (!deleted) {
      return next(new appError("Team member not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Team member deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
