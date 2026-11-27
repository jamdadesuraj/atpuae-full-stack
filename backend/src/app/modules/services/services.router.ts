import express from "express";
import { upload } from "../../config/cloudinary";
import {
  createService,
  deleteService,
  getAllServices,
  getServiceById,
  updateService,
} from "./services.controller";

const router = express.Router();

const mediaUpload = upload.fields([
  { name: "HangingImages", maxCount: 10 },
  { name: "SliderImages", maxCount: 10 },
]);

router.post("/", mediaUpload, createService); // admin only
router.get("/", getAllServices); // public
router.get("/:id", getServiceById); // public
router.put("/:id", mediaUpload, updateService); // admin only
router.delete("/:id", deleteService); // admin only

export const servicesRouter = router;
