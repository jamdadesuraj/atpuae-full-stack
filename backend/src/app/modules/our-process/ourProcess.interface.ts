import { Document } from "mongoose";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export interface IProcessSteps {
  title: ILocalizedText;
  shortDesc: ILocalizedText;
  img: string;
}

export interface IOurProcess extends Document {
  title: ILocalizedText;
  subTitle: ILocalizedText;
  highlightText: ILocalizedText;
  shortDesc: ILocalizedText;
  desc: ILocalizedText;
  buttonText: ILocalizedText;
  buttonLink: ILocalizedText;
  processSteps: IProcessSteps[];
  bgImg: string;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}
