import express from "express";
import { upload } from "../../config/cloudinary";
import {
  createOurProcess,
  getOurProcess,
  updateOurProcess,
  deleteOurProcess,
} from "./ourProcess.controller";

const router = express.Router();

// bgImg plus one image per step (processSteps[i][img]), so field names are dynamic
const images = upload.any();

router.post("/", images, createOurProcess);
router.get("/", getOurProcess);
router.put("/:id", images, updateOurProcess);
router.delete("/:id", deleteOurProcess);

export const ourProcessRouter = router;
