import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export interface ILocalizedText {
  en: string;
  ar: string;
}

export type ProjectStatus = "active" | "inactive";
export type UnitStatus = "Available" | "Reserved" | "Sold";

export interface ITag {
  name: ILocalizedText;
}

export interface IAmenity {
  name: ILocalizedText;
  img: ILocalizedText;
}

export interface INumberOfUnits {
  label: ILocalizedText;
  count: ILocalizedText;
}

export interface IAvailableUnit {
  Community: ILocalizedText;
  PropertyName: ILocalizedText;
  UnitType: ILocalizedText;
  View: ILocalizedText;
  UnitCode: ILocalizedText;
  Bedroom: ILocalizedText;
  Status: UnitStatus;
}

export interface IProject {
  _id: string;
  title: ILocalizedText;
  subTitle: ILocalizedText;
  brandName: ILocalizedText;
  shortDesc: ILocalizedText;
  desc: ILocalizedText;
  tags: ITag[];
  amenities: IAmenity[];
  numberofUnits: INumberOfUnits[];
  avalibleUnits: IAvailableUnit[]; // spelling matches the backend
  img: string;
  logo: string;
  video: string;
  status: ProjectStatus;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

interface ProjectResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

export interface ProjectListArgs {
  status?: ProjectStatus;
  search?: string;
  page?: number;
  limit?: number;
}

// must match the path where projectsRouter is mounted on the backend
const URL = "/projects";

export const projectsApi = createApi({
  reducerPath: "projectsApi",

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
  }),

  tagTypes: ["Project"],

  endpoints: (builder) => ({
    // list (optionally filter by status / search / page)
    getProjects: builder.query<IProject[], ProjectListArgs | void>({
      query: (args) => ({
        url: URL,
        method: "GET",
        params: args ?? undefined,
      }),
      transformResponse: (response: ProjectResponse<IProject[]>) =>
        response.data ?? [],
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ _id }) => ({
                type: "Project" as const,
                id: _id,
              })),
              { type: "Project" as const, id: "LIST" },
            ]
          : [{ type: "Project" as const, id: "LIST" }],
    }),

    // single
    getProjectById: builder.query<IProject, string>({
      query: (id) => `${URL}/${id}`,
      transformResponse: (response: ProjectResponse<IProject>) => response.data,
      providesTags: (_result, _error, id) => [{ type: "Project", id }],
    }),
  }),
});

export const { useGetProjectsQuery, useGetProjectByIdQuery } = projectsApi;
