"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.whyAtpRouter = void 0;
const express_1 = __importDefault(require("express"));
const cloudinary_1 = require("../../config/cloudinary");
const whyAtp_controller_1 = require("./whyAtp.controller");
const router = express_1.default.Router();
const images = cloudinary_1.upload.any();
router.post("/", images, whyAtp_controller_1.createWhyAtp);
router.get("/", whyAtp_controller_1.getWhyAtp);
router.put("/:id", images, whyAtp_controller_1.updateWhyAtp);
router.delete("/:id", whyAtp_controller_1.deleteWhyAtp);
exports.whyAtpRouter = router;
