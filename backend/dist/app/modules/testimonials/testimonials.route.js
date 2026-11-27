"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.testimonialsRouter = void 0;
const express_1 = __importDefault(require("express"));
const cloudinary_1 = require("../../config/cloudinary");
const testimonials_controller_1 = require("./testimonials.controller");
const router = express_1.default.Router();
// one photo per testimonial, sent in the "image" field
const image = cloudinary_1.upload.single("image");
router.post("/", image, testimonials_controller_1.createTestimonial);
router.get("/", testimonials_controller_1.getTestimonials);
router.put("/:id", image, testimonials_controller_1.updateTestimonial);
router.delete("/:id", testimonials_controller_1.deleteTestimonial);
exports.testimonialsRouter = router;
