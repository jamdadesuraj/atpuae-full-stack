import { Document } from "mongoose";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export interface IOurTeam extends Document {
  img: string;
  name: ILocalizedText;
  designation: ILocalizedText;
  shortDesc: ILocalizedText;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}
