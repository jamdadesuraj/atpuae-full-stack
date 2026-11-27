import mongoose, { Schema } from "mongoose";

import { ICEOIntro } from "./ceoIntro.interface";

const localizedText = new Schema(
  {
    en: { type: String, required: true, trim: true },
    ar: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const ceoIntroSchema = new Schema<ICEOIntro>(
  {
    title: { type: localizedText, required: true },
    subTitle: { type: localizedText, required: true },
    highlightText: { type: localizedText, required: true },
    shortDesc: { type: localizedText, required: true },
    desc: { type: localizedText, required: true },
    quote: { type: localizedText, required: true },
    ceoName: { type: localizedText, required: true },
    designation: { type: localizedText, required: true },
    presentLabel: { type: localizedText, required: true },
    locations: {
      type: [localizedText],
      validate: {
        validator: (v: unknown[]) => Array.isArray(v) && v.length > 0,
        message: "At least one location is required",
      },
    },
    ceoImg: { type: String, required: true },
    bgImg: { type: String, required: true },
    video: { type: String, trim: true },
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

export const CEOIntro = mongoose.model<ICEOIntro>("CEOIntro", ceoIntroSchema);
