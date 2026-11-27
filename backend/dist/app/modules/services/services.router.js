"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.servicesRouter = void 0;
const express_1 = __importDefault(require("express"));
const cloudinary_1 = require("../../config/cloudinary");
const services_controller_1 = require("./services.controller");
const router = express_1.default.Router();
const mediaUpload = cloudinary_1.upload.fields([
    { name: "HangingImages", maxCount: 10 },
    { name: "SliderImages", maxCount: 10 },
]);
router.post("/", mediaUpload, services_controller_1.createService); // admin only
router.get("/", services_controller_1.getAllServices); // public
router.get("/:id", services_controller_1.getServiceById); // public
router.put("/:id", mediaUpload, services_controller_1.updateService); // admin only
router.delete("/:id", services_controller_1.deleteService); // admin only
exports.servicesRouter = router;
