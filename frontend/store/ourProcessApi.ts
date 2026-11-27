import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export interface IProcessSteps {
  _id: number;
  title: ILocalizedText;
  shortDesc: ILocalizedText;
  img: string;
}

export interface IOurProcess {
  _id: string;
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
  createdAt: string;
  updatedAt: string;
}

interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

const URL = "/our-process";

export const ourProcessApi = createApi({
  reducerPath: "ourProcessApi",

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
  }),

  tagTypes: ["ourProcess"],

  endpoints: (builder) => ({
    getOurProcess: builder.query<IOurProcess[], void>({
      query: () => ({ url: URL, method: "GET" }),
      transformResponse: (response: ApiResponse<IOurProcess[]>) =>
        response.data ?? [],
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ _id }) => ({
                type: "ourProcess" as const,
                id: _id,
              })),
              { type: "ourProcess" as const, id: "LIST" },
            ]
          : [{ type: "ourProcess" as const, id: "LIST" }],
    }),
  }),
});

export const { useGetOurProcessQuery } = ourProcessApi;
