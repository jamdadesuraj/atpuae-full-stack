import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export interface IOurTeam {
  _id: string;
  img: string;
  name: ILocalizedText;
  designation: ILocalizedText;
  shortDesc: ILocalizedText;
  isDeleted: boolean;
  // the backend's toJSON turns these into formatted strings (en-IN, Asia/Kolkata)
  createdAt: string;
  updatedAt: string;
}

interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

// must match the path where ourTeamRouter is mounted on the backend
const URL = "/our-team";

export const ourTeamApi = createApi({
  // must match the key used in your store's reducer map
  reducerPath: "ourTeamApi",

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
  }),

  tagTypes: ["ourTeam"],

  endpoints: (builder) => ({
    // list of all team members, oldest first (don't pass lang in the admin panel,
    // you need both en and ar)
    getOurTeam: builder.query<IOurTeam[], void>({
      query: () => ({ url: URL, method: "GET" }),
      transformResponse: (response: ApiResponse<IOurTeam[]>) =>
        response.data ?? [],
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ _id }) => ({
                type: "ourTeam" as const,
                id: _id,
              })),
              { type: "ourTeam" as const, id: "LIST" },
            ]
          : [{ type: "ourTeam" as const, id: "LIST" }],
    }),
  }),
});

export const { useGetOurTeamQuery } = ourTeamApi;
