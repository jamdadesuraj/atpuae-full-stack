import mongoose, { Schema } from "mongoose";
import { ISlidingText } from "./slidingText.interface";

const localizedText = new Schema(
  {
    en: { type: String, required: true, trim: true },
    ar: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const slidingTextSchema = new Schema<ISlidingText>(
  {
    values: {
      type: [localizedText],
      validate: {
        validator: (v: unknown[]) => Array.isArray(v) && v.length > 0,
        message: "At least one value is required",
      },
    },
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

export const SlidingText = mongoose.model<ISlidingText>(
  "SlidingText",
  slidingTextSchema,
);
