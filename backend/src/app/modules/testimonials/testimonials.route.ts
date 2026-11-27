import express from "express";
import { upload } from "../../config/cloudinary";
import {
  createTestimonial,
  getTestimonials,
  updateTestimonial,
  deleteTestimonial,
} from "./testimonials.controller";

const router = express.Router();

// one photo per testimonial, sent in the "image" field
const image = upload.single("image");

router.post("/", image, createTestimonial);
router.get("/", getTestimonials);
router.put("/:id", image, updateTestimonial);
router.delete("/:id", deleteTestimonial);

export const testimonialsRouter = router;
