import { Document } from "mongoose";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export interface ITags {
  name: ILocalizedText;
}

export interface IAmenities {
  name: ILocalizedText;
  img: ILocalizedText;
}

export type UnitStatus = "Available" | "Reserved" | "Sold";

export interface IAvailableUnits {
  Community: ILocalizedText;
  PropertyName: ILocalizedText;
  UnitType: ILocalizedText;
  View: ILocalizedText;
  UnitCode: ILocalizedText;
  Bedroom: ILocalizedText;
  Status: UnitStatus;
}

export interface INumberOfUnits {
  label: ILocalizedText;
  count: ILocalizedText;
}

export interface IProjects extends Document {
  title: ILocalizedText;
  subTitle: ILocalizedText;
  brandName: ILocalizedText;
  shortDesc: ILocalizedText;
  desc: ILocalizedText;
  tags: ITags[];
  amenities: IAmenities[];
  numberofUnits: INumberOfUnits[];
  avalibleUnits: IAvailableUnits[];
  img: string;
  logo: string;
  video: string;
  status: "active" | "inactive";
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}
