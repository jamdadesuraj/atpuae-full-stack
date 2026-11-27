import mongoose, { Schema } from "mongoose";
import { IServices } from "./services.interface";

const localizedText = new Schema(
  {
    en: { type: String, required: true, trim: true },
    ar: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const loc = () => ({ type: localizedText, required: true });

const servicesSchema = new Schema(
  {
    title: loc(),
    subTitle: loc(),
    shortDesc: loc(),
    desc: loc(),

    HangingImages: { type: [String], default: [] },
    SliderImages: { type: [String], default: [] },

    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
    isDeleted: { type: Boolean, default: false },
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

export const Services = mongoose.model<IServices>("Services", servicesSchema);
