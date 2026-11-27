import { Document } from "mongoose";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export interface IDevelopers extends Document {
  developerName: ILocalizedText;
  shortDesc: ILocalizedText;
  img?: string;
  status: "active" | "inactive";
  createdAt: Date;
  updatedAt: Date;
}
