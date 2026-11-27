import { Document } from "mongoose";

export const SEO_PAGES = [
  "why-atp",
  "faq",
  "our-team",
  "location",
  "projects",
  "developers",
  "services",
  "about-us",
  "contact-us",
  "privacy-policy",
  "terms-conditions",
] as const;

export type SeoPage = (typeof SEO_PAGES)[number];

export interface ILocalizedText {
  en: string;
  ar: string;
}

export interface ISeo extends Document {
  page: SeoPage;
  title: ILocalizedText;
  subTitle: ILocalizedText;
  media: string;
  mediaType: "image" | "video";
  createdAt: Date;
  updatedAt: Date;
}
