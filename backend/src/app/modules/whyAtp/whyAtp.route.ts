import express from "express";
import { upload } from "../../config/cloudinary";
import {
  createWhyAtp,
  getWhyAtp,
  updateWhyAtp,
  deleteWhyAtp,
} from "./whyAtp.controller";

const router = express.Router();

const images = upload.any();

router.post("/", images, createWhyAtp);
router.get("/", getWhyAtp);
router.put("/:id", images, updateWhyAtp);
router.delete("/:id", deleteWhyAtp);

export const whyAtpRouter = router;
