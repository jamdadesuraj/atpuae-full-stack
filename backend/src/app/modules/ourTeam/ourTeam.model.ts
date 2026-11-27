import mongoose, { Schema } from "mongoose";
import { IOurTeam } from "./ourTeam.interface";

const localizedText = new Schema(
  {
    en: { type: String, required: true, trim: true },
    ar: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const ourTeamSchema = new Schema<IOurTeam>(
  {
    img: { type: String, required: true },
    name: { type: localizedText, required: true },
    designation: { type: localizedText, required: true },
    shortDesc: { type: localizedText, required: true },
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

export const OurTeam = mongoose.model<IOurTeam>("OurTeam", ourTeamSchema);
