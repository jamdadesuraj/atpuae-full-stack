"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.leadershipTeamRouter = void 0;
const express_1 = __importDefault(require("express"));
const cloudinary_1 = require("../../config/cloudinary");
const leadershipTeam_controller_1 = require("./leadershipTeam.controller");
const router = express_1.default.Router();
// one photo per leader (leaders[i][img]), so field names are dynamic
const images = cloudinary_1.upload.any();
router.post("/", images, leadershipTeam_controller_1.createLeadershipTeam);
router.get("/", leadershipTeam_controller_1.getLeadershipTeam);
router.put("/:id", images, leadershipTeam_controller_1.updateLeadershipTeam);
router.delete("/:id", leadershipTeam_controller_1.deleteLeadershipTeam);
exports.leadershipTeamRouter = router;
