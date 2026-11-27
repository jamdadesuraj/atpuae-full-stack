import { Document } from "mongoose";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export interface ITestimonials extends Document {
  clientName: ILocalizedText;
  designation: ILocalizedText;
  message: ILocalizedText;
  rating: number;
  status: "active" | "inactive";
  image: string;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}
