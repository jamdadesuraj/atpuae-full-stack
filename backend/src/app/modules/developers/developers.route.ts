import express from "express";

import { upload } from "../../config/cloudinary";
import {
  createDeveloper,
  deleteDeveloperById,
  getAllDevelopers,
  getDeveloperById,
  updateDeveloperById,
} from "./developers.controller";

const router = express.Router();

router.post("/", upload.single("img"), createDeveloper);
router.get("/", getAllDevelopers);
router.get("/:id", getDeveloperById);
router.put("/:id", upload.single("img"), updateDeveloperById);
router.delete("/:id", deleteDeveloperById);

export const developerRouter = router;
