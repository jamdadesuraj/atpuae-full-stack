import mongoose, { Schema } from "mongoose";
import { IDevelopers } from "./developers.interface";

const localizedText = {
  en: { type: String, required: true, trim: true },
  ar: { type: String, required: true, trim: true },
};

const developerSchema: Schema = new Schema(
  {
    developerName: {
      type: new Schema(localizedText, { _id: false }),
      required: true,
    },
    shortDesc: {
      type: new Schema(localizedText, { _id: false }),
      required: true,
    },
    img: { type: String, trim: true },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: function (doc, ret: any) {
        ret.createdAt = new Date(ret.createdAt).toLocaleString("en-IN", {
          timeZone: "Asia/Kolkata",
        });
        ret.updatedAt = new Date(ret.updatedAt).toLocaleString("en-IN", {
          timeZone: "Asia/Kolkata",
        });
        return ret;
      },
    },
  },
);

export const Developer = mongoose.model<IDevelopers>(
  "Developer",
  developerSchema,
);
