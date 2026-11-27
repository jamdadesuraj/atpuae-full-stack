import { Document } from "mongoose";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export interface IPoints {
  icon: string;
  title: ILocalizedText;
  desc: ILocalizedText;
}

export interface IWhyAtp extends Document {
  mainImg: string;
  badgeText: ILocalizedText;
  heading: ILocalizedText;
  desc: ILocalizedText;
  points: IPoints[];
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}
