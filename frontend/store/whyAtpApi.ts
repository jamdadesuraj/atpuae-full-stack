import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export interface IPoints {
  _id: number;
  icon: string;
  title: ILocalizedText;
  desc: ILocalizedText;
}

export interface IWhyAtp {
  _id: string;
  mainImg: string;
  badgeText: ILocalizedText;
  heading: ILocalizedText;
  desc: ILocalizedText;
  points: IPoints[];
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

// must match the path where whyAtpRouter is mounted on the backend
const URL = "/why-atp";

export const whyAtpApi = createApi({
  // must match the key used in your store's reducer map
  reducerPath: "whyAtpApi",

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
  }),

  tagTypes: ["whyAtp"],

  endpoints: (builder) => ({
    // list (don't pass lang in the admin panel, you need both en and ar)
    // the page uses the first document: list[0]
    getWhyAtp: builder.query<IWhyAtp[], void>({
      query: () => ({ url: URL, method: "GET" }),
      transformResponse: (response: ApiResponse<IWhyAtp[]>) =>
        response.data ?? [],
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ _id }) => ({
                type: "whyAtp" as const,
                id: _id,
              })),
              { type: "whyAtp" as const, id: "LIST" },
            ]
          : [{ type: "whyAtp" as const, id: "LIST" }],
    }),
  }),
});

export const { useGetWhyAtpQuery } = whyAtpApi;
