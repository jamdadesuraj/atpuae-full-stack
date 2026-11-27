import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export type DeveloperStatus = "active" | "inactive";

export interface IDeveloper {
  _id: string;
  developerName: ILocalizedText;
  shortDesc: ILocalizedText;
  img?: string; // image URL
  status: DeveloperStatus;
  createdAt: string;
  updatedAt: string;
}

interface DeveloperResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

// must match the path where developerRouter is mounted on the backend
const URL = "/developers";

export const developerApi = createApi({
  reducerPath: "developerApi",

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
  }),

  tagTypes: ["Developer"],

  endpoints: (builder) => ({
    // list (optionally filter by status)
    getDevelopers: builder.query<
      IDeveloper[],
      { status?: DeveloperStatus } | void
    >({
      query: (args) => ({
        url: URL,
        method: "GET",
        params: args?.status ? { status: args.status } : undefined,
      }),
      transformResponse: (response: DeveloperResponse<IDeveloper[]>) =>
        response.data ?? [],
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ _id }) => ({
                type: "Developer" as const,
                id: _id,
              })),
              { type: "Developer" as const, id: "LIST" },
            ]
          : [{ type: "Developer" as const, id: "LIST" }],
    }),
  }),
});

export const { useGetDevelopersQuery } = developerApi;
