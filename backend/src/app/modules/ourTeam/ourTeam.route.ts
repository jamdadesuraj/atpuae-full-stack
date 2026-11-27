import express from "express";
import { upload } from "../../config/cloudinary";
import {
  createOurTeam,
  getOurTeam,
  updateOurTeam,
  deleteOurTeam,
} from "./ourTeam.controller";

const router = express.Router();

// one photo per member, sent in the "img" field
const image = upload.single("img");

router.post("/", image, createOurTeam);
router.get("/", getOurTeam);
router.put("/:id", image, updateOurTeam);
router.delete("/:id", deleteOurTeam);

export const ourTeamRouter = router;
