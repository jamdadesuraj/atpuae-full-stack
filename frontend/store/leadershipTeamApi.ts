import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export interface ILeaders {
  _id: number;
  img: string;
  fullName: ILocalizedText;
  designation: ILocalizedText;
  shortDescription: ILocalizedText;
}

export interface ILeadershipTeam {
  _id: string;
  heading: ILocalizedText;
  backgroundText: ILocalizedText;
  desc: ILocalizedText;
  leaders: ILeaders[];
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

const URL = "/leadership-team";

export const leadershipTeamApi = createApi({
  reducerPath: "leadershipTeamApi",

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
  }),

  tagTypes: ["leadershipTeam"],

  endpoints: (builder) => ({
    getLeadershipTeam: builder.query<ILeadershipTeam[], void>({
      query: () => ({ url: URL, method: "GET" }),
      transformResponse: (response: ApiResponse<ILeadershipTeam[]>) =>
        response.data ?? [],
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ _id }) => ({
                type: "leadershipTeam" as const,
                id: _id,
              })),
              { type: "leadershipTeam" as const, id: "LIST" },
            ]
          : [{ type: "leadershipTeam" as const, id: "LIST" }],
    }),
  }),
});

export const { useGetLeadershipTeamQuery } = leadershipTeamApi;
