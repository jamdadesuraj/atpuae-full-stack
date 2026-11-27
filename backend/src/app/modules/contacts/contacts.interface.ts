import { Document } from "mongoose";

export const CITIES = [
  "Abu Dhabi",
  "Al Shamkhah",
  "Yas Island",
  "Saadiyat Island",
  "Fujairah",
  "Khalifa City",
] as const;

export type City = (typeof CITIES)[number];

export interface IContact extends Document {
  fullName: string;
  emailAddress: string;
  phone: string;
  city?: City;
  message: string;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}
