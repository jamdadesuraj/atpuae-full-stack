import mongoose, { Schema } from "mongoose";
import { IWhyAtp } from "./whyAtp.interface";

const localizedText = new Schema(
  {
    en: { type: String, required: true, trim: true },
    ar: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const point = new Schema(
  {
    icon: { type: String, required: true },
    title: { type: localizedText, required: true },
    desc: { type: localizedText, required: true },
  },
  { _id: false },
);

const whyAtpSchema = new Schema<IWhyAtp>(
  {
    mainImg: { type: String, required: true },
    badgeText: { type: localizedText, required: true },
    heading: { type: localizedText, required: true },
    desc: { type: localizedText, required: true },

    points: {
      type: [point],
      validate: {
        validator: (v: unknown[]) => Array.isArray(v) && v.length > 0,
        message: "At least one point is required",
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

export const WhyAtp = mongoose.model<IWhyAtp>("WhyAtp", whyAtpSchema);
