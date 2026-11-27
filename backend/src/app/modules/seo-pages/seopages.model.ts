import mongoose, { Schema } from "mongoose";
import { ISeo, SEO_PAGES } from "./seoPages.interface";

const localizedText = new Schema(
  {
    en: { type: String, required: true, trim: true },
    ar: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const seoSchema = new Schema<ISeo>(
  {
    // one document per page
    page: { type: String, enum: [...SEO_PAGES], required: true, unique: true },
    title: { type: localizedText, required: true },
    subTitle: { type: localizedText, required: true },
    media: { type: String, required: true },
    mediaType: { type: String, enum: ["image", "video"], required: true },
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

export const Seo = mongoose.model<ISeo>("Seo", seoSchema);
