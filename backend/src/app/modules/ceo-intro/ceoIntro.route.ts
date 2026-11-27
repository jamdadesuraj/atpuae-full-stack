import express from "express";
import { upload } from "../../config/cloudinary";
import {
  createCEOIntro,
  getCEOIntro,
  updateCEOIntro,
  deleteCEOIntro,
} from "./ceoIntro.controller";

const router = express.Router();

// image and video fields, so upload.fields instead of upload.none
const media = upload.fields([
  { name: "ceoImg", maxCount: 1 },
  { name: "bgImg", maxCount: 1 },
  { name: "video", maxCount: 1 },
]);

router.post("/", media, createCEOIntro);
router.get("/", getCEOIntro);
router.put("/:id", media, updateCEOIntro);
router.delete("/:id", deleteCEOIntro);

export const ceoIntroRouter = router;
