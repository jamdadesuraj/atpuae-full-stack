/* eslint-disable no-console */
import { NextFunction, Request, Response } from "express";

import { appError } from "../../errors/appError";
import { cloudinary } from "../../config/cloudinary";
import {
  developerSchema,
  developerUpdateSchema,
} from "./developers.validation";
import { Developer } from "./developers.model";

type Lang = "en" | "ar";

// Only these fields are { en, ar } objects. `status` is a plain string.
const LOCALIZED_FIELDS = ["developerName", "shortDesc"] as const;

// "https://res.cloudinary.com/x/image/upload/v123/folder/abc.png" -> "folder/abc"
const getPublicIdFromUrl = (url: string): string | null => {
  const match = url.match(/\/upload\/(?:v\d+\/)?(.+)\.[^./]+$/);
  return match ? match[1] : null;
};

const getResourceTypeFromUrl = (url: string): "image" | "video" =>
  url.includes("/video/upload/") ? "video" : "image";

// Works for both images and videos
const deleteCloudinaryMedia = async (url?: string) => {
  if (!url) return;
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

// ?lang=en|ar -> returns plain strings instead of { en, ar }
const localizeDeveloper = (developer: any, lang?: string) => {
  const obj =
    typeof developer.toJSON === "function" ? developer.toJSON() : developer;
  if (lang !== "en" && lang !== "ar") return obj;
  for (const field of LOCALIZED_FIELDS) {
    obj[field] = obj[field]?.[lang as Lang] ?? obj[field]?.en ?? "";
  }
  return obj;
};

export const createDeveloper = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { developerName, shortDesc, status } = req.body;
    const img = req.file?.path; // optional image URL

    const validatedData = developerSchema.parse({
      developerName,
      shortDesc,
      img,
      status,
    });

    const existing = await Developer.findOne({
      "developerName.en": validatedData.developerName.en,
    });

    if (existing) {
      await deleteCloudinaryMedia(img);
      return next(new appError("Developer already exists", 400));
    }

    const developer = await Developer.create(validatedData);

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Developer created successfully",
      data: developer,
    });
  } catch (error) {
    await deleteCloudinaryMedia(req.file?.path);
    next(error);
  }
};

export const getAllDevelopers = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const lang = req.query.lang as string | undefined;
    const status = req.query.status as string | undefined;

    // Optional ?status=active|inactive filter
    const filter: Record<string, unknown> = {};
    if (status === "active" || status === "inactive") {
      filter.status = status;
    }

    const developers = await Developer.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      statusCode: 200,
      message:
        developers.length > 0
          ? "Developers retrieved successfully"
          : "No developers found",
      data: developers.map((d) => localizeDeveloper(d, lang)),
    });
  } catch (error) {
    next(error);
  }
};

export const getDeveloperById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const developer = await Developer.findById(req.params.id);

    if (!developer) {
      return next(new appError("Developer not found", 404));
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Developer retrieved successfully",
      data: localizeDeveloper(developer, req.query.lang as string | undefined),
    });
  } catch (error) {
    next(error);
  }
};

export const updateDeveloperById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const existing = await Developer.findById(req.params.id);
    if (!existing) {
      await deleteCloudinaryMedia(req.file?.path);
      return next(new appError("Developer not found", 404));
    }

    const { developerName, shortDesc, status } = req.body;

    const validatedData = developerUpdateSchema.parse({
      developerName,
      shortDesc,
      status,
      ...(req.file?.path && { img: req.file.path }),
    });

    // Flatten to dot-notation so updating only "ar" doesn't wipe "en"
    const $set: Record<string, string> = {};
    for (const field of LOCALIZED_FIELDS) {
      const value = validatedData[field];
      if (!value) continue;
      (Object.keys(value) as Lang[]).forEach((lang) => {
        if (value[lang] !== undefined) {
          $set[`${field}.${lang}`] = value[lang] as string;
        }
      });
    }
    if (validatedData.img) $set.img = validatedData.img;
    if (validatedData.status) $set.status = validatedData.status;

    if (Object.keys($set).length === 0) {
      await deleteCloudinaryMedia(req.file?.path);
      return next(new appError("No data provided to update", 400));
    }

    const updated = await Developer.findByIdAndUpdate(
      req.params.id,
      { $set },
      { new: true, runValidators: true },
    );

    if (!updated) {
      await deleteCloudinaryMedia(req.file?.path);
      return next(new appError("Developer not found", 404));
    }

    // Delete the old image only after a successful DB update
    if (req.file?.path && existing.img) {
      await deleteCloudinaryMedia(existing.img);
    }

    return res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Developer updated successfully",
      data: updated,
    });
  } catch (error) {
    await deleteCloudinaryMedia(req.file?.path); // don't orphan the new upload
    next(error);
  }
};

export const deleteDeveloperById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const developer = await Developer.findByIdAndDelete(req.params.id);

    if (!developer) {
      return next(new appError("Developer not found", 404));
    }

    await deleteCloudinaryMedia(developer.img);

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: "Developer deleted successfully",
      data: developer,
    });
  } catch (error) {
    next(error);
  }
};
