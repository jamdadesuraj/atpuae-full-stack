import mongoose, { Schema } from "mongoose";
import { IProjects } from "./projects.interface";

const localizedText = new Schema(
  {
    en: { type: String, required: true, trim: true },
    ar: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const loc = () => ({ type: localizedText, required: true });

const tagSchema = new Schema({ name: loc() }, { _id: false });

const amenitySchema = new Schema({ name: loc(), img: loc() }, { _id: false });

const numberOfUnitsSchema = new Schema(
  { label: loc(), count: loc() },
  { _id: false },
);

const availableUnitSchema = new Schema(
  {
    Community: loc(),
    PropertyName: loc(),
    UnitType: loc(),
    View: loc(),
    UnitCode: loc(),
    Bedroom: loc(),
    Status: {
      type: String,
      enum: ["Available", "Reserved", "Sold"],
      required: true,
    },
  },
  { _id: false },
);

const projectsSchema: Schema = new Schema(
  {
    title: loc(),
    subTitle: loc(),
    brandName: loc(),
    shortDesc: loc(),
    desc: loc(),

    tags: { type: [tagSchema], default: [] },
    amenities: { type: [amenitySchema], default: [] },
    numberofUnits: { type: [numberOfUnitsSchema], default: [] },
    avalibleUnits: { type: [availableUnitSchema], default: [] },

    img: { type: String, required: true, trim: true },
    logo: { type: String, required: true, trim: true },
    video: { type: String, required: true, trim: true },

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

export const Projects = mongoose.model<IProjects>("Projects", projectsSchema);
