import mongoose, { Schema } from "mongoose";
import { ILeadershipTeam } from "./leadershipTeam.interface";

const localizedText = new Schema(
  {
    en: { type: String, required: true, trim: true },
    ar: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const leader = new Schema(
  {
    img: { type: String, required: true },
    fullName: { type: localizedText, required: true },
    designation: { type: localizedText, required: true },
    shortDescription: { type: localizedText, required: true },
  },
  { _id: false },
);

const leadershipTeamSchema = new Schema<ILeadershipTeam>(
  {
    heading: { type: localizedText, required: true },
    backgroundText: { type: localizedText, required: true },
    desc: { type: localizedText, required: true },

    leaders: {
      type: [leader],
      validate: {
        validator: (v: unknown[]) => Array.isArray(v) && v.length > 0,
        message: "At least one leader is required",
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

export const LeadershipTeam = mongoose.model<ILeadershipTeam>(
  "LeadershipTeam",
  leadershipTeamSchema,
);
