import { Document } from "mongoose";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export interface ISlidingText extends Document {
  values: ILocalizedText[];
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}
