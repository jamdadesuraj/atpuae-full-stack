import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export interface ITestimonials {
  _id: string;
  clientName: ILocalizedText;
  designation: ILocalizedText;
  message: ILocalizedText;
  rating: number;
  status: "active" | "inactive";
  image: string;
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

const URL = "/testimonials";

export const testimonialsApi = createApi({
  reducerPath: "testimonialsApi",

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
  }),

  tagTypes: ["testimonials"],

  endpoints: (builder) => ({
    getTestimonials: builder.query<
      ITestimonials[],
      "active" | "inactive" | void
    >({
      query: (status) => ({
        url: URL,
        method: "GET",
        params: status ? { status } : undefined,
      }),
      transformResponse: (response: ApiResponse<ITestimonials[]>) =>
        response.data ?? [],
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ _id }) => ({
                type: "testimonials" as const,
                id: _id,
              })),
              { type: "testimonials" as const, id: "LIST" },
            ]
          : [{ type: "testimonials" as const, id: "LIST" }],
    }),
  }),
});

export const { useGetTestimonialsQuery } = testimonialsApi;
