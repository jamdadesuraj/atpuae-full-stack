import { Document } from "mongoose";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export interface ICEOIntro extends Document {
  title: ILocalizedText;
  subTitle: ILocalizedText;
  highlightText: ILocalizedText;
  shortDesc: ILocalizedText;
  desc: ILocalizedText;
  quote: ILocalizedText;
  ceoName: ILocalizedText;
  designation: ILocalizedText;
  presentLabel: ILocalizedText;
  locations: ILocalizedText[];
  ceoImg: string;
  bgImg: string;
  video?: string;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}
