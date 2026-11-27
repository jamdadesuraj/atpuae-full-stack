import mongoose, { Schema } from "mongoose";
import { ITestimonials } from "./testimonials.interface";

const localizedText = new Schema(
  {
    en: { type: String, required: true, trim: true },
    ar: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const testimonialsSchema = new Schema<ITestimonials>(
  {
    clientName: { type: localizedText, required: true },
    designation: { type: localizedText, required: true },
    message: { type: localizedText, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
    image: { type: String, required: true },
    isDeleted: { type: Boolean, default: false },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret: any) => {
        const fmt = (d: Date) =>
          new Date(d).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
        if (ret.createdAt) ret.createdAt = fmt(ret.createdAt);
        if (ret.updatedAt) ret.updatedAt = fmt(ret.updatedAt);
        delete ret.__v;
        return ret;
      },
    },
  },
);

export const Testimonials = mongoose.model<ITestimonials>(
  "Testimonials",
  testimonialsSchema,
);
