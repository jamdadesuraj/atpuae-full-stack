"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.seoRouter = void 0;
const express_1 = __importDefault(require("express"));
const cloudinary_1 = require("../../config/cloudinary");
const seoPages_controller_1 = require("./seoPages.controller");
const router = express_1.default.Router();
// one image or video per page, sent in the "media" field
const media = cloudinary_1.upload.single("media");
router.get("/", seoPages_controller_1.getSeo);
router.get("/:page", seoPages_controller_1.getSeoByPage);
router.put("/:page", media, seoPages_controller_1.saveSeo);
exports.seoRouter = router;
