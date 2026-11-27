import mongoose, { Schema } from "mongoose";
import { IOurProcess } from "./ourProcess.interface";

const localizedText = new Schema(
  {
    en: { type: String, required: true, trim: true },
    ar: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const processStep = new Schema(
  {
    title: { type: localizedText, required: true },
    shortDesc: { type: localizedText, required: true },
    img: { type: String, required: true },
  },
  { _id: false },
);

const ourProcessSchema = new Schema<IOurProcess>(
  {
    title: { type: localizedText, required: true },
    subTitle: { type: localizedText, required: true },
    highlightText: { type: localizedText, required: true },
    shortDesc: { type: localizedText, required: true },
    desc: { type: localizedText, required: true },
    buttonText: { type: localizedText, required: true },
    buttonLink: { type: localizedText, required: true },

    processSteps: {
      type: [processStep],
      validate: {
        validator: (v: unknown[]) => Array.isArray(v) && v.length > 0,
        message: "At least one process step is required",
      },
    },

    bgImg: { type: String, required: true },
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

export const OurProcess = mongoose.model<IOurProcess>(
  "OurProcess",
  ourProcessSchema,
);
