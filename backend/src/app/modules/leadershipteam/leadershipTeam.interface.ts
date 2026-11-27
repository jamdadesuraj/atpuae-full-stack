import { Document } from "mongoose";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export interface ILeaders {
  img: string;
  fullName: ILocalizedText;
  designation: ILocalizedText;
  shortDescription: ILocalizedText;
}

export interface ILeadershipTeam extends Document {
  heading: ILocalizedText;
  backgroundText: ILocalizedText;
  desc: ILocalizedText;
  leaders: ILeaders[];
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}
