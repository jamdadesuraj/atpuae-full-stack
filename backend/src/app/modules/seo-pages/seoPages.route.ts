import express from "express";
import { upload } from "../../config/cloudinary";
import { getSeo, getSeoByPage, saveSeo } from "./seoPages.controller";

const router = express.Router();

// one image or video per page, sent in the "media" field
const media = upload.single("media");

router.get("/", getSeo);
router.get("/:page", getSeoByPage);
router.put("/:page", media, saveSeo);

export const seoRouter = router;
