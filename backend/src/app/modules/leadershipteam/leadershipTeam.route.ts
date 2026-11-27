import express from "express";
import { upload } from "../../config/cloudinary";
import {
  createLeadershipTeam,
  getLeadershipTeam,
  updateLeadershipTeam,
  deleteLeadershipTeam,
} from "./leadershipTeam.controller";

const router = express.Router();

// one photo per leader (leaders[i][img]), so field names are dynamic
const images = upload.any();

router.post("/", images, createLeadershipTeam);
router.get("/", getLeadershipTeam);
router.put("/:id", images, updateLeadershipTeam);
router.delete("/:id", deleteLeadershipTeam);

export const leadershipTeamRouter = router;
