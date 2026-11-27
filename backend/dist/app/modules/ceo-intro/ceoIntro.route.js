"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ceoIntroRouter = void 0;
const express_1 = __importDefault(require("express"));
const cloudinary_1 = require("../../config/cloudinary");
const ceoIntro_controller_1 = require("./ceoIntro.controller");
const router = express_1.default.Router();
// image and video fields, so upload.fields instead of upload.none
const media = cloudinary_1.upload.fields([
    { name: "ceoImg", maxCount: 1 },
    { name: "bgImg", maxCount: 1 },
    { name: "video", maxCount: 1 },
]);
router.post("/", media, ceoIntro_controller_1.createCEOIntro);
router.get("/", ceoIntro_controller_1.getCEOIntro);
router.put("/:id", media, ceoIntro_controller_1.updateCEOIntro);
router.delete("/:id", ceoIntro_controller_1.deleteCEOIntro);
exports.ceoIntroRouter = router;
