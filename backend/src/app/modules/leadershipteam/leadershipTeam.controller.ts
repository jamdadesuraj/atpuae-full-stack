import { NextFunction, Request, Response } from "express";

import { appError } from "../../errors/appError";
import {
  LeadershipTeamSchema,
  LeadershipTeamUpdateSchema,
} from "./leadershipTeam.validation";
import { LeadershipTeam } from "./leadershipTeam.model";

type Lang = "en" | "ar";

const LOCALIZED_FIELDS = ["heading", "backgroundText", "desc"] as const;

const uploadedFiles = (req: Request): Express.Multer.File[] =>
  Array.isArray(req.files) ? req.files : [];

// multer turns heading[en] / leaders[0][fullName][en] into nested objects/arrays
const pickFromBody = (req: Request) => {
  const body: Record<string, any> = req.body ?? {};
  const data: Record<string, any> = {};

  for (const f of LOCALIZED_FIELDS) {
    if (body[f] !== undefined) data[f] = body[f];
  }

  if (body.leaders !== undefined) {
    // a single item can arrive as an object instead of an array
    const leaders: any[] = (
      Array.isArray(body.leaders) ? body.leaders : Object.values(body.leaders)
    ).map((l: any) => ({ ...l }));

    // leaders[i][img] files -> leader i (cloudinary returns the url in file.path)
    for (const file of uploadedFiles(req)) {
      const m = file.fieldname.match(/^leaders\[(\d+)\]\[img\]$/);
      if (m && leaders[Number(m[1])]) leaders[Number(m[1])].img = file.path;
    }

    data.leaders = leaders;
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
  if (Array.isArray(obj.leaders)) {
    obj.leaders = obj.leaders.map((l: any) => ({
      ...l,
      fullName: pick(l.fullName, lang),
      designation: pick(l.designation, lang),
      shortDescription: pick(l.shortDescription, lang),
    }));
  }
  return obj;
};

export const createLeadershipTeam = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validated = LeadershipTeamSchema.parse(pickFromBody(req));

    // single document: only one is allowed, edit it instead
    const existing = await LeadershipTeam.findOne({ isDeleted: { $ne: true } });
    if (existing) {
      return next(
        new appError("Leadership team already exists, please update it", 400),
      );
    }

    const created = await LeadershipTeam.create(validated);

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Leadership team created successfully",
      data: created,
    });
  } catch (error) {
    next(error);
  }
};

export const getLeadershipTeam = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const lang = req.query.lang as string | undefined;
    const data = await LeadershipTeam.find({ isDeleted: { $ne: true } }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message:
        data.length > 0
          ? "Leadership team retrieved successfully"
          : "No leadership team found",
      data: data.map((d) => localizeDoc(d, lang)),
    });
  } catch (error) {
    next(error);
  }
};

export const updateLeadershipTeam = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validated = LeadershipTeamUpdateSchema.parse(pickFromBody(req));

    // only set what was actually sent
    const $set = Object.fromEntries(
      Object.entries(validated).filter(([, v]) => v !== undefined),
    );

    if (Object.keys($set).length === 0) {
      return next(new appError("No data provided to update", 400));
    }

    const updated = await LeadershipTeam.findOneAndUpdate(
      { _id: req.params.id, isDeleted: { $ne: true } },
      { $set },
      { new: true, runValidators: true },
    );

    if (!updated) {
      return next(new appError("Leadership team not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Leadership team updated successfully",
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteLeadershipTeam = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const deleted = await LeadershipTeam.findOneAndUpdate(
      { _id: req.params.id, isDeleted: { $ne: true } },
      { $set: { isDeleted: true } },
      { new: true },
    );

    if (!deleted) {
      return next(new appError("Leadership team not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Leadership team deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
