import { Document } from "mongoose";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export interface IValue {
  title: ILocalizedText;
  desc: ILocalizedText;
}

export interface IAboutUs extends Document {
  title: ILocalizedText;
  subTitle: ILocalizedText;
  shortDesc: ILocalizedText;
  missionTitle: ILocalizedText;
  missionSubTitle: ILocalizedText;
  mission: ILocalizedText;
  vision: ILocalizedText;
  highlightsTitle: ILocalizedText;
  values: IValue[];
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}
