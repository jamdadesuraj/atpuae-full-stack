import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

/* -------------------------------- Types -------------------------------- */

export interface ILocalizedText {
  en: string;
  ar: string;
}

export interface IHighlight {
  icon: string;
  title: ILocalizedText;
  desc: ILocalizedText;
}

/** One card in the "Core Values" tab */
export interface ICoreValue {
  _id?: string;
  title: ILocalizedText; // e.g. "Quality"
  text: ILocalizedText; // e.g. "A commitment to delivering..."
}

export interface IAboutUs {
  _id: string;

  /* Left column */
  subTitle: ILocalizedText; // badge: "About Us"
  title: ILocalizedText; // h2: "We deliver Real Estate projects"
  shortDesc: ILocalizedText; // paragraph: "Established in 2013..."

  /* Right card header */
  missionTitle: ILocalizedText; // "Our Values"
  missionSubTitle: ILocalizedText; // italic line: "At ATP, our core values guide..."

  /* Tabs */
  mission: ILocalizedText;
  vision: ILocalizedText;
  values: ICoreValue[];

  /* Images */
  img1: string; // section background (bg8)
  img2: string; // card header image (bg3)

  /* Not used by this component (optional) */
  highlightsTitle?: ILocalizedText;
  highlights?: IHighlight[];
  whoWeAreTitle?: ILocalizedText;
  whoWeAresubTitle?: ILocalizedText;
  whoWeAreHightlightTitle?: ILocalizedText;
  whoWeAreDesc?: ILocalizedText;

  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

interface IApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

/* ------------------------------ Constants ------------------------------ */

const TAG = "AboutUs" as const;
const LIST_TAG = { type: TAG, id: "LIST" } as const;

/* --------------------------------- API --------------------------------- */

export const aboutUsApi = createApi({
  reducerPath: "aboutUsApi",

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
  }),

  tagTypes: [TAG],

  endpoints: (builder) => ({
    // The About Us section shows a single record, so return the first one
    getAboutUs: builder.query<IAboutUs | null, void>({
      query: () => "about-us",
      transformResponse: (res: IApiResponse<IAboutUs | IAboutUs[]>) => {
        const item = Array.isArray(res.data) ? res.data[0] : res.data;
        return item && !item.isDeleted ? item : null;
      },
      providesTags: (result) =>
        result ? [LIST_TAG, { type: TAG, id: result._id }] : [LIST_TAG],
    }),
  }),
});

export const { useGetAboutUsQuery } = aboutUsApi;
