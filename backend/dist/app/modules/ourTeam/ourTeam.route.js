"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ourTeamRouter = void 0;
const express_1 = __importDefault(require("express"));
const cloudinary_1 = require("../../config/cloudinary");
const ourTeam_controller_1 = require("./ourTeam.controller");
const router = express_1.default.Router();
// one photo per member, sent in the "img" field
const image = cloudinary_1.upload.single("img");
router.post("/", image, ourTeam_controller_1.createOurTeam);
router.get("/", ourTeam_controller_1.getOurTeam);
router.put("/:id", image, ourTeam_controller_1.updateOurTeam);
router.delete("/:id", ourTeam_controller_1.deleteOurTeam);
exports.ourTeamRouter = router;
