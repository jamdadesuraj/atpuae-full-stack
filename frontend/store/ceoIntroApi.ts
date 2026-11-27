import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export interface ICEOIntro {
  _id: string;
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
  createdAt: string;
  updatedAt: string;
}

interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

// must match the path where ceoIntroRouter is mounted on the backend
const URL = "/ceo-intro";

export const ceoIntroApi = createApi({
  // must match the key used in your store's reducer map
  reducerPath: "ceoIntroApi",

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
  }),

  tagTypes: ["CEOIntro"],

  endpoints: (builder) => ({
    // list (don't pass lang in the admin panel, you need both en and ar)
    // the page uses the first document: list[0]
    getCEOIntro: builder.query<ICEOIntro[], void>({
      query: () => ({ url: URL, method: "GET" }),
      transformResponse: (response: ApiResponse<ICEOIntro[]>) =>
        response.data ?? [],
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ _id }) => ({
                type: "CEOIntro" as const,
                id: _id,
              })),
              { type: "CEOIntro" as const, id: "LIST" },
            ]
          : [{ type: "CEOIntro" as const, id: "LIST" }],
    }),
  }),
});

export const { useGetCEOIntroQuery } = ceoIntroApi;
