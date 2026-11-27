import express from "express";
import { upload } from "../../config/cloudinary";
import {
  createProject,
  deleteProject,
  getAllProjects,
  getProjectById,
  updateProject,
} from "./projects.controller";

const router = express.Router();

const mediaUpload = upload.fields([
  { name: "img", maxCount: 1 },
  { name: "logo", maxCount: 1 },
  { name: "video", maxCount: 1 },
  { name: "amenityImages", maxCount: 50 },
]);

router.post("/", mediaUpload, createProject); // admin only
router.get("/", getAllProjects); // public
router.get("/:id", getProjectById); // public
router.put("/:id", mediaUpload, updateProject); // admin only
router.delete("/:id", deleteProject); // admin only

export const projectsRouter = router;
