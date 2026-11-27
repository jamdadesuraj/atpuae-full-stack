import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export type ServicesStatus = "active" | "inactive";

export interface IServices {
  _id: string;
  title: ILocalizedText;
  subTitle: ILocalizedText;
  shortDesc: ILocalizedText;
  desc: ILocalizedText;
  HangingImages: string[];
  SliderImages: string[];
  status: ServicesStatus;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ServicesListArgs {
  status?: ServicesStatus;
  search?: string;
  page?: number;
  limit?: number;
  // omit in admin screens: with lang set, the backend returns plain strings
  // instead of { en, ar } objects
  lang?: "en" | "ar";
}

export interface ServicesMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface ServicesResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

interface ServicesListResponse extends ServicesResponse<IServices[]> {
  meta: ServicesMeta;
}

export interface ServicesList {
  data: IServices[];
  meta: ServicesMeta;
}

// must match the path where servicesRouter is mounted on the backend
const URL = "/services";

export const servicesApi = createApi({
  // must match the key used in your store's reducer map
  reducerPath: "servicesApi",

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
  }),

  tagTypes: ["Service"],

  endpoints: (builder) => ({
    // list (optionally filter by status / search / page)
    getServices: builder.query<ServicesList, ServicesListArgs | void>({
      query: (args) => ({
        url: URL,
        method: "GET",
        params: args ?? undefined,
      }),
      transformResponse: (response: ServicesListResponse): ServicesList => ({
        data: response.data ?? [],
        meta: response.meta,
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.data.map(({ _id }) => ({
                type: "Service" as const,
                id: _id,
              })),
              { type: "Service" as const, id: "LIST" },
            ]
          : [{ type: "Service" as const, id: "LIST" }],
    }),

    // single
    getServiceById: builder.query<
      IServices,
      { id: string; lang?: "en" | "ar" }
    >({
      query: ({ id, lang }) => ({
        url: `${URL}/${id}`,
        params: lang ? { lang } : undefined,
      }),
      transformResponse: (response: ServicesResponse<IServices>) =>
        response.data,
      providesTags: (_result, _error, { id }) => [{ type: "Service", id }],
    }),
  }),
});

export const { useGetServicesQuery, useGetServiceByIdQuery } = servicesApi;
