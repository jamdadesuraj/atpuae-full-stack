import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export interface ISlidingText {
  _id: string;
  values: ILocalizedText[];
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

// must match the path where slidingTextRouter is mounted on the backend
const URL = "/sliding-text";

export const slidingTextApi = createApi({
  // must match the key used in your store's reducer map
  reducerPath: "slidingTextApi",

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
  }),

  tagTypes: ["SlidingText"],

  endpoints: (builder) => ({
    getSlidingText: builder.query<ISlidingText[], void>({
      query: () => ({ url: URL, method: "GET" }),
      transformResponse: (response: ApiResponse<ISlidingText[]>) =>
        response.data ?? [],
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ _id }) => ({
                type: "SlidingText" as const,
                id: _id,
              })),
              { type: "SlidingText" as const, id: "LIST" },
            ]
          : [{ type: "SlidingText" as const, id: "LIST" }],
    }),
  }),
});

export const { useGetSlidingTextQuery } = slidingTextApi;
