"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ourProcessRouter = void 0;
const express_1 = __importDefault(require("express"));
const cloudinary_1 = require("../../config/cloudinary");
const ourProcess_controller_1 = require("./ourProcess.controller");
const router = express_1.default.Router();
// bgImg plus one image per step (processSteps[i][img]), so field names are dynamic
const images = cloudinary_1.upload.any();
router.post("/", images, ourProcess_controller_1.createOurProcess);
router.get("/", ourProcess_controller_1.getOurProcess);
router.put("/:id", images, ourProcess_controller_1.updateOurProcess);
router.delete("/:id", ourProcess_controller_1.deleteOurProcess);
exports.ourProcessRouter = router;
