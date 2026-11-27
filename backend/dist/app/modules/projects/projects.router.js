"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.projectsRouter = void 0;
const express_1 = __importDefault(require("express"));
const cloudinary_1 = require("../../config/cloudinary");
const projects_controller_1 = require("./projects.controller");
const router = express_1.default.Router();
const mediaUpload = cloudinary_1.upload.fields([
    { name: "img", maxCount: 1 },
    { name: "logo", maxCount: 1 },
    { name: "video", maxCount: 1 },
    { name: "amenityImages", maxCount: 50 },
]);
router.post("/", mediaUpload, projects_controller_1.createProject); // admin only
router.get("/", projects_controller_1.getAllProjects); // public
router.get("/:id", projects_controller_1.getProjectById); // public
router.put("/:id", mediaUpload, projects_controller_1.updateProject); // admin only
router.delete("/:id", projects_controller_1.deleteProject); // admin only
exports.projectsRouter = router;
