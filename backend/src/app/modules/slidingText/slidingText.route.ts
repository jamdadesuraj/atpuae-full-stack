import express from "express";
import { upload } from "../../config/cloudinary";
import {
  createSlidingText,
  getSlidingText,
  updateSlidingText,
  deleteSlidingText,
} from "./slidingText.controller";

const router = express.Router();

router.post("/", upload.none(), createSlidingText);
router.get("/", getSlidingText);
router.put("/:id", upload.none(), updateSlidingText);
router.delete("/:id", deleteSlidingText);

export const slidingTextRouter = router;
